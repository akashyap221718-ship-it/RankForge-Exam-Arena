import { randomUUID } from "node:crypto";
import { Router, type IRouter } from "express";
import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import { and, desc, eq } from "drizzle-orm";
import { db, postsTable, postAttachmentsTable } from "@workspace/db";
import { getAuthenticatedUserId } from "../lib/learner";
import { storage } from "../lib/storage";

const router: IRouter = Router();

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PDF_SIZE = 10 * 1024 * 1024;
const MAX_UPLOAD_SIZE = MAX_PDF_SIZE;

const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_SIZE,
    files: 1,
  },
});

function requireUser(req: Request, res: Response): string | null {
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

function handleUpload(req: Request, res: Response, next: NextFunction) {
  upload.single("file")(req, res, (error: unknown) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        res.status(status).json({
          error:
            error.code === "LIMIT_FILE_SIZE"
              ? "File size cannot exceed 10 MB"
              : "Invalid upload",
        });
        return;
      }

      next(error);
      return;
    }

    next();
  });
}

async function postExists(postId: number): Promise<boolean> {
  const [post] = await db
    .select({ id: postsTable.id })
    .from(postsTable)
    .where(eq(postsTable.id, postId))
    .limit(1);

  return Boolean(post);
}

// List attachment metadata without exposing storage object keys.
router.get("/posts/:id/attachments", async (req, res, next) => {
  try {
    if (!requireUser(req, res)) return;

    const postId = parsePositiveId(req.params.id);
    if (!postId) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    if (!(await postExists(postId))) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const attachments = await db
      .select({
        id: postAttachmentsTable.id,
        postId: postAttachmentsTable.postId,
        originalName: postAttachmentsTable.originalName,
        mimeType: postAttachmentsTable.mimeType,
        sizeBytes: postAttachmentsTable.sizeBytes,
        createdAt: postAttachmentsTable.createdAt,
      })
      .from(postAttachmentsTable)
      .where(eq(postAttachmentsTable.postId, postId))
      .orderBy(desc(postAttachmentsTable.createdAt));

    res.json(attachments);
  } catch (error) {
    next(error);
  }
});

// Upload one image or PDF to private Object Storage.
router.post("/posts/:id/attachments", handleUpload, async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const postId = parsePositiveId(String(req.params.id));
    if (!postId) {
      res.status(400).json({ error: "Invalid post ID" });
      return;
    }

    if (!(await postExists(postId))) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({
        error: 'Select a file using the "file" field',
      });
      return;
    }

    const detected = await fileTypeFromBuffer(file.buffer);
    const mimeType = detected?.mime;

    if (!mimeType || !allowedTypes[mimeType]) {
      res.status(415).json({
        error: "Only JPEG, PNG, WebP images and PDF files are allowed",
      });
      return;
    }

    if (mimeType.startsWith("image/") && file.size > MAX_IMAGE_SIZE) {
      res.status(413).json({
        error: "Images cannot exceed 5 MB",
      });
      return;
    }

    const extension = allowedTypes[mimeType];
    const objectKey = `community/${postId}/${randomUUID()}.${extension}`;

    const originalName =
      file.originalname
        .replace(/[\\/]/g, "_")
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .trim()
        .slice(0, 200) || `attachment.${extension}`;

    const stored = await storage.uploadFromBytes(objectKey, file.buffer);

    if (!stored.ok) {
      res.status(502).json({ error: "Unable to store file" });
      return;
    }

    try {
      const [attachment] = await db
        .insert(postAttachmentsTable)
        .values({
          postId,
          uploaderUserId: userId,
          objectKey,
          originalName,
          mimeType,
          sizeBytes: file.size,
        })
        .returning({
          id: postAttachmentsTable.id,
          postId: postAttachmentsTable.postId,
          originalName: postAttachmentsTable.originalName,
          mimeType: postAttachmentsTable.mimeType,
          sizeBytes: postAttachmentsTable.sizeBytes,
          createdAt: postAttachmentsTable.createdAt,
        });

      if (!attachment) {
        throw new Error("Attachment record was not created");
      }

      res.status(201).json(attachment);
    } catch (error) {
      // Best-effort cleanup if the database insert fails.
      await storage.delete(objectKey).catch(() => undefined);
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

// Authenticated users can download an attachment through the API.
router.get("/attachments/:id/download", async (req, res, next) => {
  try {
    if (!requireUser(req, res)) return;

    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid attachment ID" });
      return;
    }

    const [attachment] = await db
      .select()
      .from(postAttachmentsTable)
      .where(eq(postAttachmentsTable.id, id))
      .limit(1);

    if (!attachment) {
      res.status(404).json({ error: "Attachment not found" });
      return;
    }

    const downloaded = await storage.downloadAsBytes(attachment.objectKey);

    if (!downloaded.ok) {
      res.status(502).json({ error: "Unable to retrieve file" });
      return;
    }

    const [buffer] = downloaded.value;
    const safeName = attachment.originalName.replace(/["\\\r\n]/g, "_");

    res.setHeader("Content-Type", attachment.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(attachment.originalName)}`,
    );
    res.setHeader("Content-Length", buffer.length);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

// Uploader or post owner may delete an attachment.
router.delete("/attachments/:id", async (req, res, next) => {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid attachment ID" });
      return;
    }

    const [attachment] = await db
      .select()
      .from(postAttachmentsTable)
      .where(eq(postAttachmentsTable.id, id))
      .limit(1);

    if (!attachment) {
      res.status(404).json({ error: "Attachment not found" });
      return;
    }

    const [post] = await db
      .select({ userId: postsTable.userId })
      .from(postsTable)
      .where(eq(postsTable.id, attachment.postId))
      .limit(1);

    if (attachment.uploaderUserId !== userId && post?.userId !== userId) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const deletedObject = await storage.delete(attachment.objectKey);

    if (!deletedObject.ok) {
      res.status(502).json({ error: "Unable to delete stored file" });
      return;
    }

    await db
      .delete(postAttachmentsTable)
      .where(
        and(
          eq(postAttachmentsTable.id, id),
          eq(postAttachmentsTable.objectKey, attachment.objectKey),
        ),
      );

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
