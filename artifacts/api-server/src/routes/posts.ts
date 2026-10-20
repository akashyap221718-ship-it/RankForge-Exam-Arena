import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db, insertPostSchema, postsTable } from "@workspace/db";
import { getAuthenticatedUserId } from "../lib/learner";

const router: IRouter = Router();

function requireUser(req: Parameters<typeof getAuthenticatedUserId>[0], res: import("express").Response) {
  const userId = getAuthenticatedUserId(req);

  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }

  return userId;
}

// List the latest 50 posts.
router.get("/posts", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const posts = await db
      .select()
      .from(postsTable)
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
      .values({
        userId,
        content: parsed.data.content,
      })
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

// A user can delete only their own post.
router.delete("/posts/:id", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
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
