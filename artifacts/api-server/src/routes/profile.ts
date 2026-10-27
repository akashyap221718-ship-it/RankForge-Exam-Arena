import { Router, type IRouter } from "express";
import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import { storage } from "../lib/storage";
import { getAuth } from "@clerk/express";
import { db, learnerProfilesTable } from "@workspace/db";
import { UpdateProfileBody, UpdateProfileResponse } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { ensureLearnerProfile, getAuthenticatedUserId, toProfileResponse } from "../lib/learner";

const router: IRouter = Router();

const PHOTO_MAX_SIZE = 5 * 1024 * 1024;
const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PHOTO_MAX_SIZE, files: 1 },
});

function handlePhotoUpload(req: Request, res: Response, next: NextFunction) {
  photoUpload.single("file")(req, res, (error: unknown) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
          error: error.code === "LIMIT_FILE_SIZE"
            ? "Profile photos cannot exceed 5 MB"
            : "Invalid photo upload",
        });
        return;
      }
      next(error);
      return;
    }
    next();
  });
}


router.use((req, res, next) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
});


// PROFILE_PHOTO_UPLOAD_PATCH
router.post("/profile/photo", handlePhotoUpload, async (req, res, next) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Choose an image using the "file" field' });
      return;
    }

    const detected = await fileTypeFromBuffer(file.buffer);
    const types: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = detected?.mime ? types[detected.mime] : undefined;
    if (!extension) {
      res.status(415).json({ error: "Only JPEG, PNG, and WebP images are allowed" });
      return;
    }

    const profile = await ensureLearnerProfile(req);
    const objectKey = `profile-photos/${userId}/${randomUUID()}.${extension}`;
    const stored = await storage.uploadFromBytes(objectKey, file.buffer);
    if (!stored.ok) {
      res.status(502).json({ error: "Unable to store profile photo" });
      return;
    }

    try {
      const [updated] = await db
        .update(learnerProfilesTable)
        .set({ profilePhotoKey: objectKey })
        .where(eq(learnerProfilesTable.userId, userId))
        .returning();

      if (!updated) throw new Error("Profile was not updated");
      res.json(UpdateProfileResponse.parse(toProfileResponse(req, updated)));

      if (profile.profilePhotoKey) {
        void storage.delete(profile.profilePhotoKey).catch(() => undefined);
      }
    } catch (error) {
      await storage.delete(objectKey).catch(() => undefined);
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

router.get("/profile", async (req, res, next) => {
  try {
    const profile = await ensureLearnerProfile(req);
    res.json(UpdateProfileResponse.parse(toProfileResponse(req, profile)));
  } catch (error) {
    next(error);
  }
});

router.patch("/profile", async (req, res, next) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const parsed = UpdateProfileBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    await ensureLearnerProfile(req);
    const update = Object.fromEntries(
      Object.entries(parsed.data).map(([key, value]) => [key, value === "" ? null : value]),
    );
    const [profile] = await db
      .update(learnerProfilesTable)
      .set(update)
      .where(eq(learnerProfilesTable.userId, userId))
      .returning();
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }
    res.json(UpdateProfileResponse.parse(toProfileResponse(req, profile)));
  } catch (error) {
    next(error);
  }
});

export default router;