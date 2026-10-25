import { Router, type IRouter } from "express";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  db,
  insertPostSchema,
  insertPostCommentSchema,
  insertPostReportSchema,
  postsTable,
  learnerProfilesTable,
  postLikesTable,
  postCommentsTable,
  postReportsTable,
} from "@workspace/db";
import { getAuthenticatedUserId } from "../lib/learner";

const router: IRouter = Router();

function requireUser(
  req: Parameters<typeof getAuthenticatedUserId>[0],
  res: import("express").Response,
) {
  const userId = getAuthenticatedUserId(req);

  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }

  return userId;
}

function parsePositiveId(value: string): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function postExists(postId: number): Promise<boolean> {
  const [post] = await db
    .select({ id: postsTable.id })
    .from(postsTable)
    .where(eq(postsTable.id, postId))
    .limit(1);

  return Boolean(post);
}

// List the latest 50 posts with like counts and the current user's like status.
router.get("/posts", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const posts = await db
      .select({
        id: postsTable.id,
        userId: postsTable.userId,
        authorName: learnerProfilesTable.fullName,
        authorUsername: learnerProfilesTable.username,
        content: postsTable.content,
        createdAt: postsTable.createdAt,
        updatedAt: postsTable.updatedAt,
        likeCount: sql<number>`(
          SELECT count(*)::int
          FROM post_likes
          WHERE post_likes.post_id = ${postsTable.id}
        )`,
        likedByMe: sql<boolean>`EXISTS (
          SELECT 1
          FROM post_likes
          WHERE post_likes.post_id = ${postsTable.id}
            AND post_likes.user_id = ${userId}
        )`,
        commentCount: sql<number>`(
          SELECT count(*)::int
          FROM post_comments
          WHERE post_comments.post_id = ${postsTable.id}
        )`,
      })
      .from(postsTable)
      .leftJoin(
        learnerProfilesTable,
        eq(learnerProfilesTable.userId, postsTable.userId),
      )
      .orderBy(desc(postsTable.createdAt))
      .limit(50);

    res.json(posts);
  } catch (error) {
    next(error);
  }
});

// Create a post for the authenticated user.
router.post("/posts", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const parsed = insertPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [post] = await db
      .insert(postsTable)
      .values({ userId, content: parsed.data.content })
      .returning();

    if (!post) {
      res.status(500).json({ error: "Unable to create post" });
      return;
    }

    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
});

// Like a post. Repeating this request does not create duplicate likes.
router.post("/posts/:id/like", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const postId = parsePositiveId(req.params.id);
    if (!postId) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    if (!(await postExists(postId))) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    await db
      .insert(postLikesTable)
      .values({ postId, userId })
      .onConflictDoNothing();

    res.json({ liked: true });
  } catch (error) {
    next(error);
  }
});

// Unlike a post.
router.delete("/posts/:id/like", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const postId = parsePositiveId(req.params.id);
    if (!postId) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    await db
      .delete(postLikesTable)
      .where(
        and(
          eq(postLikesTable.postId, postId),
          eq(postLikesTable.userId, userId),
        ),
      );

    res.json({ liked: false });
  } catch (error) {
    next(error);
  }
});

// Get comments for a post.
router.get("/posts/:id/comments", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const postId = parsePositiveId(req.params.id);
    if (!postId) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    if (!(await postExists(postId))) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const comments = await db
      .select({
        id: postCommentsTable.id,
        postId: postCommentsTable.postId,
        userId: postCommentsTable.userId,
        content: postCommentsTable.content,
        createdAt: postCommentsTable.createdAt,
        updatedAt: postCommentsTable.updatedAt,
      })
      .from(postCommentsTable)
      .where(eq(postCommentsTable.postId, postId))
      .orderBy(desc(postCommentsTable.createdAt))
      .limit(100);

    res.json(comments);
  } catch (error) {
    next(error);
  }
});

// Add a comment.
router.post("/posts/:id/comments", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const postId = parsePositiveId(req.params.id);
    if (!postId) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    if (!(await postExists(postId))) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const parsed = insertPostCommentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [comment] = await db
      .insert(postCommentsTable)
      .values({
        postId,
        userId,
        content: parsed.data.content,
      })
      .returning();

    if (!comment) {
      res.status(500).json({ error: "Unable to create comment" });
      return;
    }

    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
});

// Users can delete only their own comments.
router.delete(
  "/posts/:postId/comments/:commentId",
  async (req, res, next) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;

      const postId = parsePositiveId(req.params.postId);
      const commentId = parsePositiveId(req.params.commentId);

      if (!postId || !commentId) {
        res.status(400).json({ error: "Invalid post or comment ID" });
        return;
      }

      const [deleted] = await db
        .delete(postCommentsTable)
        .where(
          and(
            eq(postCommentsTable.id, commentId),
            eq(postCommentsTable.postId, postId),
            eq(postCommentsTable.userId, userId),
          ),
        )
        .returning({ id: postCommentsTable.id });

      if (!deleted) {
        res.status(404).json({ error: "Comment not found" });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

// Report a post. A user may report each post only once.
router.post("/posts/:id/report", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const postId = parsePositiveId(req.params.id);
    if (!postId) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    if (!(await postExists(postId))) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const parsed = insertPostReportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [report] = await db
      .insert(postReportsTable)
      .values({
        postId,
        reporterUserId: userId,
        reason: parsed.data.reason,
        details: parsed.data.details ?? null,
      })
      .onConflictDoNothing()
      .returning({ id: postReportsTable.id });

    if (!report) {
      res.status(409).json({ error: "You have already reported this post" });
      return;
    }

    res.status(201).json({ success: true, reportId: report.id });
  } catch (error) {
    next(error);
  }
});

// A user can delete only their own post.
router.delete("/posts/:id", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    const [deletedPost] = await db
      .delete(postsTable)
      .where(and(eq(postsTable.id, id), eq(postsTable.userId, userId)))
      .returning({ id: postsTable.id });

    if (!deletedPost) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
