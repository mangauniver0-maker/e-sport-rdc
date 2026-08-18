import { Router, type IRouter } from "express";
import { db, coachesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateCoachBody,
  UpdateCoachBody,
  GetCoachParams,
  UpdateCoachParams,
  DeleteCoachParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/coaches", async (_req, res): Promise<void> => {
  const coaches = await db.select().from(coachesTable).orderBy(coachesTable.createdAt);
  res.json(coaches);
});

router.post("/coaches", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateCoachBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [coach] = await db.insert(coachesTable).values(parsed.data).returning();
  res.status(201).json(coach);
});

router.get("/coaches/:id", async (req, res): Promise<void> => {
  const params = GetCoachParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [coach] = await db.select().from(coachesTable).where(eq(coachesTable.id, params.data.id));
  if (!coach) {
    res.status(404).json({ error: "Coach not found" });
    return;
  }
  res.json(coach);
});

router.patch("/coaches/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateCoachParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateCoachBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [coach] = await db.update(coachesTable).set(body.data).where(eq(coachesTable.id, params.data.id)).returning();
  if (!coach) {
    res.status(404).json({ error: "Coach not found" });
    return;
  }
  res.json(coach);
});

router.delete("/coaches/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteCoachParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(coachesTable).where(eq(coachesTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Coach not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
