import { Router, type IRouter } from "express";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import {
  db,
  directConversationsTable,
  directMessagesTable,
  learnerProfilesTable,
} from "@workspace/db";
import { ensureLearnerProfile, getAuthenticatedUserId } from "../lib/learner";

const router: IRouter = Router();

function requireUser(req: Parameters<typeof getAuthenticatedUserId>[0], res: import("express").Response) {
  const userId = getAuthenticatedUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return userId;
}

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function getMemberConversation(conversationId: number, userId: string) {
  const [conversation] = await db
    .select()
    .from(directConversationsTable)
    .where(
      and(
        eq(directConversationsTable.id, conversationId),
        or(
          eq(directConversationsTable.userOneId, userId),
          eq(directConversationsTable.userTwoId, userId),
        ),
      ),
    )
    .limit(1);
  return conversation;
}

// Search registered learner profiles. Email and private account details are not exposed.
router.get("/messages/users", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    await ensureLearnerProfile(req);
    const query = String(req.query.q ?? "").trim().slice(0, 60);
    if (query.length < 2) {
      res.json([]);
      return;
    }

    const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
    const users = await db
      .select({
        userId: learnerProfilesTable.userId,
        fullName: learnerProfilesTable.fullName,
        username: learnerProfilesTable.username,
        college: learnerProfilesTable.college,
        branch: learnerProfilesTable.branch,
      })
      .from(learnerProfilesTable)
      .where(
        and(
          sql`${learnerProfilesTable.userId} <> ${userId}`,
          or(
            ilike(learnerProfilesTable.fullName, pattern),
            ilike(learnerProfilesTable.username, pattern),
          ),
        ),
      )
      .orderBy(asc(learnerProfilesTable.fullName))
      .limit(20);

    res.json(users);
  } catch (error) {
    next(error);
  }
});

// List conversations involving the current user.
router.get("/messages/conversations", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    await ensureLearnerProfile(req);

    const rows = await db
      .select({
        id: directConversationsTable.id,
        userOneId: directConversationsTable.userOneId,
        userTwoId: directConversationsTable.userTwoId,
        updatedAt: directConversationsTable.updatedAt,
      })
      .from(directConversationsTable)
      .where(
        or(
          eq(directConversationsTable.userOneId, userId),
          eq(directConversationsTable.userTwoId, userId),
        ),
      )
      .orderBy(desc(directConversationsTable.updatedAt))
      .limit(100);

    const conversations = await Promise.all(
      rows.map(async (conversation) => {
        const otherUserId =
          conversation.userOneId === userId
            ? conversation.userTwoId
            : conversation.userOneId;

        const [otherUser] = await db
          .select({
            userId: learnerProfilesTable.userId,
            fullName: learnerProfilesTable.fullName,
            username: learnerProfilesTable.username,
            college: learnerProfilesTable.college,
            branch: learnerProfilesTable.branch,
          })
          .from(learnerProfilesTable)
          .where(eq(learnerProfilesTable.userId, otherUserId))
          .limit(1);

        const [lastMessage] = await db
          .select({
            content: directMessagesTable.content,
            senderId: directMessagesTable.senderId,
            createdAt: directMessagesTable.createdAt,
          })
          .from(directMessagesTable)
          .where(eq(directMessagesTable.conversationId, conversation.id))
          .orderBy(desc(directMessagesTable.createdAt))
          .limit(1);

        return { ...conversation, otherUser, lastMessage: lastMessage ?? null };
      }),
    );

    res.json(conversations);
  } catch (error) {
    next(error);
  }
});

// Start or retrieve a one-to-one conversation.
router.post("/messages/conversations", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    await ensureLearnerProfile(req);
    const otherUserId =
      typeof req.body?.userId === "string" ? req.body.userId.trim() : "";

    if (!otherUserId || otherUserId === userId || otherUserId.length > 255) {
      res.status(400).json({ error: "Choose another valid user" });
      return;
    }

    const [otherUser] = await db
      .select({ userId: learnerProfilesTable.userId })
      .from(learnerProfilesTable)
      .where(eq(learnerProfilesTable.userId, otherUserId))
      .limit(1);

    if (!otherUser) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const [userOneId, userTwoId] = [userId, otherUserId].sort();
    await db
      .insert(directConversationsTable)
      .values({ userOneId, userTwoId })
      .onConflictDoNothing();

    const [conversation] = await db
      .select()
      .from(directConversationsTable)
      .where(
        and(
          eq(directConversationsTable.userOneId, userOneId),
          eq(directConversationsTable.userTwoId, userTwoId),
        ),
      )
      .limit(1);

    if (!conversation) {
      res.status(500).json({ error: "Unable to open conversation" });
      return;
    }

    res.status(200).json(conversation);
  } catch (error) {
    next(error);
  }
});

// Read messages only if the signed-in user belongs to the conversation.
router.get("/messages/conversations/:id", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const conversationId = parseId(req.params.id);
    if (!conversationId) {
      res.status(400).json({ error: "Invalid conversation ID" });
      return;
    }

    const conversation = await getMemberConversation(conversationId, userId);
    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const messages = await db
      .select({
        id: directMessagesTable.id,
        conversationId: directMessagesTable.conversationId,
        senderId: directMessagesTable.senderId,
        content: directMessagesTable.content,
        createdAt: directMessagesTable.createdAt,
      })
      .from(directMessagesTable)
      .where(eq(directMessagesTable.conversationId, conversationId))
      .orderBy(asc(directMessagesTable.createdAt))
      .limit(500);

    res.json(messages);
  } catch (error) {
    next(error);
  }
});

// Send a text message to a conversation member.
router.post("/messages/conversations/:id/messages", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const conversationId = parseId(req.params.id);
    if (!conversationId) {
      res.status(400).json({ error: "Invalid conversation ID" });
      return;
    }

    const content =
      typeof req.body?.content === "string" ? req.body.content.trim() : "";

    if (!content || content.length > 4000) {
      res.status(400).json({ error: "Message must contain 1–4000 characters" });
      return;
    }

    const conversation = await getMemberConversation(conversationId, userId);
    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const [message] = await db
      .insert(directMessagesTable)
      .values({ conversationId, senderId: userId, content })
      .returning();

    await db
      .update(directConversationsTable)
      .set({ updatedAt: new Date() })
      .where(eq(directConversationsTable.id, conversationId));

    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
});

export default router;
