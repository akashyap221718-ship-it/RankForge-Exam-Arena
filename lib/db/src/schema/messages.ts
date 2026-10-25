import { index, integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { learnerProfilesTable } from "./learner";

export const directConversationsTable = pgTable(
  "direct_conversations",
  {
    id: serial("id").primaryKey(),
    userOneId: text("user_one_id")
      .notNull()
      .references(() => learnerProfilesTable.userId, { onDelete: "cascade" }),
    userTwoId: text("user_two_id")
      .notNull()
      .references(() => learnerProfilesTable.userId, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("direct_conversations_pair_idx").on(table.userOneId, table.userTwoId),
    index("direct_conversations_user_one_idx").on(table.userOneId),
    index("direct_conversations_user_two_idx").on(table.userTwoId),
  ],
);

export const directMessagesTable = pgTable(
  "direct_messages",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id")
      .notNull()
      .references(() => directConversationsTable.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => learnerProfilesTable.userId, { onDelete: "cascade" }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("direct_messages_conversation_created_idx").on(table.conversationId, table.createdAt),
  ],
);
