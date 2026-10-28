import { Router, type IRouter } from "express";
import { and, count, eq } from "drizzle-orm";
import {
  db,
  learnerProfilesTable,
  learnerStatsTable,
  followsTable,
} from "@workspace/db";
import { getAuthenticatedUserId, ensureLearnerProfile } from "../lib/learner";

const router: IRouter = Router();

async function findProfile(username: string) {
  const rows = await db
    .select({
      userId: learnerProfilesTable.userId,
      fullName: learnerProfilesTable.fullName,
      username: learnerProfilesTable.username,
      college: learnerProfilesTable.college,
      course: learnerProfilesTable.course,
      branch: learnerProfilesTable.branch,
      year: learnerProfilesTable.year,
      graduationYear: learnerProfilesTable.graduationYear,
      skills: learnerProfilesTable.skills,
      programmingLanguages: learnerProfilesTable.programmingLanguages,
      interests: learnerProfilesTable.interests,
      careerGoal: learnerProfilesTable.careerGoal,
      preferredJobRole: learnerProfilesTable.preferredJobRole,
      learningGoals: learnerProfilesTable.learningGoals,
      skillLevel: learnerProfilesTable.skillLevel,
      targetCompanies: learnerProfilesTable.targetCompanies,
    })
    .from(learnerProfilesTable)
    .where(eq(learnerProfilesTable.username, username))
    .limit(2);

  return rows;
}

async function getFollowInfo(requesterId: string, targetId: string) {
  const [followers, following, relation] = await Promise.all([
    db.select({ value: count() }).from(followsTable)
      .where(eq(followsTable.followingId, targetId)),
    db.select({ value: count() }).from(followsTable)
      .where(eq(followsTable.followerId, targetId)),
    db.select({ id: followsTable.id }).from(followsTable)
      .where(and(
        eq(followsTable.followerId, requesterId),
        eq(followsTable.followingId, targetId),
      ))
      .limit(1),
  ]);

  return {
    followersCount: Number(followers[0]?.value ?? 0),
    followingCount: Number(following[0]?.value ?? 0),
    isFollowing: relation.length > 0,
  };
}

router.get("/people/profile/:username", async (req, res, next) => {
  try {
    const requesterId = getAuthenticatedUserId(req);
    if (!requesterId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const username = String(req.params.username ?? "").trim().replace(/^@/, "");
    if (!username || username.length > 60) {
      res.status(400).json({ error: "Invalid username" });
      return;
    }

    const rows = await findProfile(username);

    if (rows.length === 0) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }
    if (rows.length > 1) {
      res.status(409).json({ error: "This username is not unique yet. Ask the user to update it in Settings." });
      return;
    }

    const profile = rows[0];
    const followInfo = await getFollowInfo(requesterId, profile.userId);
    const { userId: _privateUserId, ...publicProfile } = profile;

    res.json({ ...publicProfile, ...followInfo });
  } catch (error) {
    next(error);
  }
});

async function updateFollow(req: Parameters<Parameters<typeof router.post>[1]>[0], res: Parameters<Parameters<typeof router.post>[1]>[1], next: Parameters<Parameters<typeof router.post>[1]>[2], follow: boolean) {
  try {
    const requesterId = getAuthenticatedUserId(req);
    if (!requesterId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const username = String(req.params.username ?? "").trim().replace(/^@/, "");
    if (!username || username.length > 60) {
      res.status(400).json({ error: "Invalid username" });
      return;
    }

    await ensureLearnerProfile(req);

    const rows = await findProfile(username);
    if (rows.length === 0) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }
    if (rows.length > 1) {
      res.status(409).json({ error: "This username is not unique yet." });
      return;
    }

    const targetId = rows[0].userId;
    if (requesterId === targetId) {
      res.status(400).json({ error: "You cannot follow yourself." });
      return;
    }

    const relation = and(
      eq(followsTable.followerId, requesterId),
      eq(followsTable.followingId, targetId),
    );

    if (follow) {
      await db.insert(followsTable)
        .values({ followerId: requesterId, followingId: targetId })
        .onConflictDoNothing();
    } else {
      await db.delete(followsTable).where(relation);
    }

    res.json({
      success: true,
      ...(await getFollowInfo(requesterId, targetId)),
    });
  } catch (error) {
    next(error);
  }
}

router.post("/people/profile/:username/follow", (req, res, next) =>
  updateFollow(req, res, next, true),
);

router.delete("/people/profile/:username/follow", (req, res, next) =>
  updateFollow(req, res, next, false),
);

export default router;
