import { Router } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import membersRouter from "./members";
import subscriptionsRouter from "./subscriptions";
import paymentsRouter from "./payments";
import coachesRouter from "./coaches";
import programsRouter from "./programs";
import schedulesRouter from "./schedules";
import galleryRouter from "./gallery";
import newsRouter from "./news";
import messagesRouter from "./messages";
import settingsRouter from "./settings";

const router = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(dashboardRouter);
router.use(membersRouter);
router.use(subscriptionsRouter);
router.use(paymentsRouter);
router.use(coachesRouter);
router.use(programsRouter);
router.use(schedulesRouter);
router.use(galleryRouter);
router.use(newsRouter);
router.use(messagesRouter);
router.use(settingsRouter);

export default router;
