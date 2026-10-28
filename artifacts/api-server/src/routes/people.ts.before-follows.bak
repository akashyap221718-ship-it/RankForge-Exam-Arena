import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, learnerProfilesTable, learnerStatsTable } from "@workspace/db";
import { getAuthenticatedUserId } from "../lib/learner";

const router: IRouter = Router();

// Public-safe fields only. Never return email, phone number, or account ID.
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

    const rows = await db
      .select({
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

    if (rows.length === 0) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    if (rows.length > 1) {
      res.status(409).json({ error: "This username is not unique yet. Ask the user to update it in Settings." });
      return;
    }

    const profile = rows[0];
    res.json(profile);
  } catch (error) {
    next(error);
  }
});

export default router;
