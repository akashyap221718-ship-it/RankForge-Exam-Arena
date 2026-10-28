import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { postsTable } from "./posts";
import { learnerProfilesTable } from "./learner";

// One like per user per post
export const postLikesTable = pgTable(
  "post_likes",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id")
      .notNull()
      .references(() => postsTable.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("post_likes_post_user_unique").on(
      table.postId,
      table.userId,
    ),
    index("post_likes_post_id_idx").on(table.postId),
  ],
);

// Comments on community posts
export const postCommentsTable = pgTable(
  "post_comments",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id")
      .notNull()
      .references(() => postsTable.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("post_comments_post_created_idx").on(
      table.postId,
      table.createdAt,
    ),
    index("post_comments_user_id_idx").on(table.userId),
  ],
);

export const insertPostCommentSchema = createInsertSchema(
  postCommentsTable,
  {
    content: z.string().trim().min(1).max(2000),
  },
).pick({
  content: true,
});

export type PostComment = typeof postCommentsTable.$inferSelect;

// Branch, subject and topic tags
export const communityTagsTable = pgTable(
  "community_tags",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    kind: text("kind").notNull().default("topic"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("community_tags_name_unique").on(table.name),
    uniqueIndex("community_tags_slug_unique").on(table.slug),
    index("community_tags_kind_idx").on(table.kind),
  ],
);

// Many-to-many relationship between posts and tags
export const postTagsTable = pgTable(
  "post_tags",
  {
    postId: integer("post_id")
      .notNull()
      .references(() => postsTable.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => communityTagsTable.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.postId, table.tagId] }),
    index("post_tags_tag_id_idx").on(table.tagId),
  ],
);

// Reports submitted by users for moderation
export const postReportsTable = pgTable(
  "post_reports",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id")
      .notNull()
      .references(() => postsTable.id, { onDelete: "cascade" }),
    reporterUserId: text("reporter_user_id").notNull(),
    reason: text("reason").notNull(),
    details: text("details"),
    status: text("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("post_reports_post_reporter_unique").on(
      table.postId,
      table.reporterUserId,
    ),
    index("post_reports_status_created_idx").on(
      table.status,
      table.createdAt,
    ),
  ],
);

export const insertPostReportSchema = createInsertSchema(postReportsTable, {
  reason: z.enum([
    "spam",
    "harassment",
    "inappropriate",
    "misinformation",
    "copyright",
    "other",
  ]),
  details: z.string().trim().max(1000).optional(),
}).pick({
  reason: true,
  details: true,
});

export type PostReport = typeof postReportsTable.$inferSelect;

// Files attached to community posts (actual files live in Object Storage)
export const postAttachmentsTable = pgTable(
  "post_attachments",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id")
      .notNull()
      .references(() => postsTable.id, { onDelete: "cascade" }),
    uploaderUserId: text("uploader_user_id").notNull(),
    objectKey: text("object_key").notNull().unique(),
    originalName: text("original_name").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("post_attachments_post_id_idx").on(table.postId),
    index("post_attachments_uploader_idx").on(table.uploaderUserId),
  ],
);

export type PostAttachment = typeof postAttachmentsTable.$inferSelect;

// User-to-user follow relationships
export const followsTable = pgTable(
  "follows",
  {
    id: serial("id").primaryKey(),
    followerId: text("follower_id")
      .notNull()
      .references(() => learnerProfilesTable.userId, { onDelete: "cascade" }),
    followingId: text("following_id")
      .notNull()
      .references(() => learnerProfilesTable.userId, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("follows_follower_following_unique").on(
      table.followerId,
      table.followingId,
    ),
    index("follows_follower_id_idx").on(table.followerId),
    index("follows_following_id_idx").on(table.followingId),
  ],
);
