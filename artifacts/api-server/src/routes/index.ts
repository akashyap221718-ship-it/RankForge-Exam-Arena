import { Router, type IRouter } from "express";
import healthRouter from "./health";
import examArenaRouter from "./exam-arena";
import profileRouter from "./profile";
import platformRouter from "./platform";
import postsRouter from "./posts";
import attachmentsRouter from "./attachments";
import messagesRouter from "./messages";

const router: IRouter = Router();

router.use(healthRouter);
router.use(examArenaRouter);
router.use(profileRouter);
router.use(platformRouter);
router.use(postsRouter);
router.use(attachmentsRouter);
router.use(messagesRouter);

export default router;
