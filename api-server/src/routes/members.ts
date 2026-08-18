import { Router, type IRouter } from "express";
import { db, membersTable, subscriptionsTable } from "@workspace/db";
import { eq, ilike, or, count, sql } from "drizzle-orm";
import {
  CreateMemberBody,
  UpdateMemberBody,
  GetMemberParams,
  UpdateMemberParams,
  DeleteMemberParams,
  ListMembersQueryParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function getMemberWithSubscription(id: number) {
  const [member] = await db
    .select({
      id: membersTable.id,
      fullName: membersTable.fullName,
      email: membersTable.email,
      phone: membersTable.phone,
      gender: membersTable.gender,
      birthDate: membersTable.birthDate,
      address: membersTable.address,
      subscriptionId: membersTable.subscriptionId,
      subscriptionName: subscriptionsTable.name,
      startDate: membersTable.startDate,
      comment: membersTable.comment,
      status: membersTable.status,
      createdAt: membersTable.createdAt,
    })
    .from(membersTable)
    .leftJoin(subscriptionsTable, eq(membersTable.subscriptionId, subscriptionsTable.id))
    .where(eq(membersTable.id, id));
  return member;
}

router.get("/members", requireAdmin, async (req, res): Promise<void> => {
  const params = ListMembersQueryParams.safeParse(req.query);
  const page = params.success ? (params.data.page ?? 1) : 1;
  const limit = params.success ? (params.data.limit ?? 20) : 20;
  const search = params.success ? params.data.search : undefined;
  const offset = (page - 1) * limit;

  const conditions = search
    ? [
        ilike(membersTable.fullName, `%${search}%`),
        ilike(membersTable.email, `%${search}%`),
        ilike(membersTable.phone, `%${search}%`),
      ]
    : [];

  const baseQuery = db
    .select({
      id: membersTable.id,
      fullName: membersTable.fullName,
      email: membersTable.email,
      phone: membersTable.phone,
      gender: membersTable.gender,
      birthDate: membersTable.birthDate,
      address: membersTable.address,
      subscriptionId: membersTable.subscriptionId,
      subscriptionName: subscriptionsTable.name,
      startDate: membersTable.startDate,
      comment: membersTable.comment,
      status: membersTable.status,
      createdAt: membersTable.createdAt,
    })
    .from(membersTable)
    .leftJoin(subscriptionsTable, eq(membersTable.subscriptionId, subscriptionsTable.id));

  const members = conditions.length
    ? await baseQuery.where(or(...conditions)).limit(limit).offset(offset)
    : await baseQuery.limit(limit).offset(offset);

  const [{ value: total }] = conditions.length
    ? await db.select({ value: count() }).from(membersTable).where(or(...conditions))
    : await db.select({ value: count() }).from(membersTable);

  res.json({ members, total, page, limit });
});

router.post("/members", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [inserted] = await db.insert(membersTable).values(parsed.data).returning();
  const member = await getMemberWithSubscription(inserted.id);
  res.status(201).json(member);
});

router.get("/members/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = GetMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const member = await getMemberWithSubscription(params.data.id);
  if (!member) {
    res.status(404).json({ error: "Member not found" });
    return;
  }
  res.json(member);
});

router.patch("/members/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateMemberBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [updated] = await db.update(membersTable).set(body.data).where(eq(membersTable.id, params.data.id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Member not found" });
    return;
  }
  const member = await getMemberWithSubscription(updated.id);
  res.json(member);
});

router.delete("/members/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(membersTable).where(eq(membersTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Member not found" });
    return;
  }
  res.sendStatus(204);
});

// Public registration
router.post("/register", async (req, res): Promise<void> => {
  const parsed = CreateMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [inserted] = await db.insert(membersTable).values(parsed.data).returning();
  const member = await getMemberWithSubscription(inserted.id);
  res.status(201).json(member);
});

export default router;
