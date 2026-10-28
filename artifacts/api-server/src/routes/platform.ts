import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { db, feedbackTable, jobsTable, engineeringBranchesTable, engineeringSubjectsTable, studyMaterialsTable } from "@workspace/db";
import {
  CreateFeedbackBody,
  CreateFeedbackResponse,
  GetCodingProblemParams,
  GetCodingProblemResponse,
  ListCodingProblemsQueryParams,
  ListCodingProblemsResponse,
  ListCodingSubmissionsQueryParams,
  RunCodingSolutionBody,
  RunCodingSolutionResponse,
  ListEngineeringMaterialsQueryParams,
  ListEngineeringMaterialsResponse,
  ListInterviewQuestionsQueryParams,
  ListInterviewQuestionsResponse,
  ListInterviewRolesResponse,
  ListJobsQueryParams,
  ListJobsResponse,
  SubmitCodingSolutionBody,
  ListCodingSubmissionsResponse,
  SubmitCodingSolutionResponse,
} from "@workspace/api-zod";
import { and, asc, eq, ilike, or } from "drizzle-orm";
import { getAuthenticatedUserId } from "../lib/learner";
import { CodingError, getProblem, listProblems, listSubmissions, runCode, submitCode } from "../lib/coding";
import { allowRun } from "../lib/judge";

const router: IRouter = Router();

router.use((req, res, next) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
});

const interviewQuestions = [
  { id: 1, role: "Software Developer", category: "Data Structures & Algorithms", prompt: "How would you find the first non-repeating character in a string, and what are the time and space costs?", difficulty: "Easy", answerGuide: "Describe a frequency map followed by an ordered scan. State why the two passes remain linear." },
  { id: 2, role: "Software Developer", category: "OOP", prompt: "Explain composition versus inheritance using a system you have built or studied.", difficulty: "Medium", answerGuide: "Compare reuse, coupling, substitutability, and how the choice affects testing and future change." },
  { id: 3, role: "Data Analyst", category: "SQL", prompt: "How would you identify customers whose second purchase occurred within 30 days of their first?", difficulty: "Medium", answerGuide: "Use window functions or a grouped first-purchase CTE, then join to the next purchase date and filter the interval." },
  { id: 4, role: "Data Analyst", category: "Statistics", prompt: "What is the difference between correlation and causation, and how would you investigate a surprising correlation?", difficulty: "Medium", answerGuide: "Discuss confounders, selection bias, experiment design, and how segmentation can reveal Simpson's paradox." },
  { id: 5, role: "Data Engineer", category: "ETL/ELT", prompt: "What makes a data pipeline idempotent, and why does that matter when a job retries?", difficulty: "Medium", answerGuide: "Explain deterministic keys, checkpoints, upserts, and how retries avoid duplicate downstream records." },
  { id: 6, role: "Data Engineer", category: "Distributed systems", prompt: "How would you reason about late-arriving events in a daily aggregate?", difficulty: "Hard", answerGuide: "Cover event time versus processing time, watermarks, backfills, and a correction strategy for closed windows." },
];

router.get("/jobs", async (req, res, next) => {
  try {
    const parsed = ListJobsQueryParams.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const filters = [eq(jobsTable.active, 1)];
    if (parsed.data.search) {
      filters.push(or(ilike(jobsTable.title, `%${parsed.data.search}%`), ilike(jobsTable.company, `%${parsed.data.search}%`))!);
    }
    if (parsed.data.workType) filters.push(eq(jobsTable.workType, parsed.data.workType));
    if (parsed.data.location) filters.push(ilike(jobsTable.location, `%${parsed.data.location}%`));
    const jobs = await db.select().from(jobsTable).where(and(...filters)).orderBy(jobsTable.updatedAt);
    res.json(ListJobsResponse.parse(jobs.map((job) => ({
      ...job,
      salary: job.salary ?? null,
      applicationDeadline: job.applicationDeadline ?? null,
      updatedAt: job.updatedAt.toISOString(),
    }))));
  } catch (error) {
    next(error);
  }
});

router.get("/engineering/materials", async (req, res, next) => {
  try {
    const parsed = ListEngineeringMaterialsQueryParams.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const rows = await db
      .select({
        id: studyMaterialsTable.id,
        branch: engineeringBranchesTable.name,
        subject: engineeringSubjectsTable.name,
        title: studyMaterialsTable.title,
        materialType: studyMaterialsTable.materialType,
        summary: studyMaterialsTable.summary,
        content: studyMaterialsTable.content,
      })
      .from(studyMaterialsTable)
      .innerJoin(
        engineeringSubjectsTable,
        eq(studyMaterialsTable.subjectId, engineeringSubjectsTable.id),
      )
      .innerJoin(
        engineeringBranchesTable,
        eq(engineeringSubjectsTable.branchId, engineeringBranchesTable.id),
      )
      .where(
        parsed.data.branch
          ? ilike(engineeringBranchesTable.name, `%${parsed.data.branch}%`)
          : undefined,
      )
      .orderBy(asc(engineeringBranchesTable.name), asc(engineeringSubjectsTable.name), asc(studyMaterialsTable.title));

    const items = rows.map((row) => {
      const topicSource = `${row.title} ${row.subject} ${row.summary}`;
      const topics = [...new Set(
        (topicSource.match(/[A-Za-z][A-Za-z0-9+#.-]{2,}/g) ?? [])
          .map((topic) => topic.replace(/[.,;:]+$/, ""))
          .filter((topic) => topic.length >= 4)
      )].slice(0, 6);

      return {
        ...row,
        content: row.content ?? row.summary,
        topics,
      };
    });

    res.json(ListEngineeringMaterialsResponse.parse(items));
  } catch (error) {
    next(error);
  }
});

router.get("/interview/roles", (_req, res) => {
  const grouped = new Map<string, string[]>();
  for (const question of interviewQuestions) {
    grouped.set(question.role, [...(grouped.get(question.role) ?? []), question.category]);
  }
  res.json(ListInterviewRolesResponse.parse([...grouped.entries()].map(([role, categories]) => ({
    role,
    questionCount: interviewQuestions.filter((question) => question.role === role).length,
    categories: [...new Set(categories)],
  }))));
});

router.get("/interview/questions", (req, res) => {
  const parsed = ListInterviewQuestionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const items = parsed.data.role
    ? interviewQuestions.filter((question) => question.role.toLowerCase() === parsed.data.role!.toLowerCase())
    : interviewQuestions;
  res.json(ListInterviewQuestionsResponse.parse(items));
});

function requireUser(req: Parameters<typeof getAuthenticatedUserId>[0], res: import("express").Response): string | null {
  const userId = getAuthenticatedUserId(req);
  if (!userId) res.status(401).json({ error: "Unauthorized" });
  return userId;
}

function handleCodingError(error: unknown, res: import("express").Response, next: import("express").NextFunction) {
  if (error instanceof CodingError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  next(error);
}

router.get("/coding/problems", async (req, res, next) => {
  const parsed = ListCodingProblemsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    res.json(ListCodingProblemsResponse.parse(await listProblems(userId, parsed.data)));
  } catch (error) {
    next(error);
  }
});

router.get("/coding/problems/:slug", async (req, res, next) => {
  const parsed = GetCodingProblemParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    const problem = await getProblem(userId, parsed.data.slug);
    if (!problem) {
      res.status(404).json({ error: "Problem not found" });
      return;
    }
    res.json(GetCodingProblemResponse.parse(problem));
  } catch (error) {
    next(error);
  }
});

router.post("/coding/run", async (req, res, next) => {
  const parsed = RunCodingSolutionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    if (!allowRun(userId)) {
      res.status(429).json({ error: "Too many runs. Please wait a minute and try again." });
      return;
    }
    res.json(RunCodingSolutionResponse.parse(await runCode(parsed.data)));
  } catch (error) {
    handleCodingError(error, res, next);
  }
});

router.get("/coding/submissions", async (req, res, next) => {
  const parsed = ListCodingSubmissionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    res.json(ListCodingSubmissionsResponse.parse(await listSubmissions(userId, parsed.data.problemId)));
  } catch (error) {
    next(error);
  }
});

router.post("/coding/submissions", async (req, res, next) => {
  const parsed = SubmitCodingSolutionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    if (!allowRun(userId)) {
      res.status(429).json({ error: "Too many submissions. Please wait a minute and try again." });
      return;
    }
    res.status(201).json(SubmitCodingSolutionResponse.parse(await submitCode(userId, parsed.data)));
  } catch (error) {
    handleCodingError(error, res, next);
  }
});

router.post("/feedback", async (req, res, next) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const parsed = CreateFeedbackBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [feedback] = await db.insert(feedbackTable).values({ userId, ...parsed.data }).returning();
    if (!feedback) {
      res.status(500).json({ error: "Unable to save feedback" });
      return;
    }
    res.status(201).json(CreateFeedbackResponse.parse({
      id: feedback.id,
      category: feedback.category,
      subject: feedback.subject,
      description: feedback.description,
      status: feedback.status,
      createdAt: feedback.createdAt.toISOString(),
    }));
  } catch (error) {
    next(error);
  }
});

export default router;