import { Router, type IRouter } from "express";
import { db, paymentsTable, membersTable, subscriptionsTable } from "@workspace/db";
import { eq, ilike, or, count } from "drizzle-orm";
import {
  CreatePaymentBody,
  GetPaymentParams,
  ListPaymentsQueryParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

const paymentWithNames = {
  id: paymentsTable.id,
  memberId: paymentsTable.memberId,
  memberName: membersTable.fullName,
  subscriptionId: paymentsTable.subscriptionId,
  subscriptionName: subscriptionsTable.name,
  amount: paymentsTable.amount,
  date: paymentsTable.date,
  status: paymentsTable.status,
  method: paymentsTable.method,
  notes: paymentsTable.notes,
  createdAt: paymentsTable.createdAt,
};

router.get("/payments", requireAdmin, async (req, res): Promise<void> => {
  const params = ListPaymentsQueryParams.safeParse(req.query);
  const page = params.success ? (params.data.page ?? 1) : 1;
  const limit = params.success ? (params.data.limit ?? 20) : 20;
  const search = params.success ? params.data.search : undefined;
  const status = params.success ? params.data.status : undefined;
  const offset = (page - 1) * limit;

  const baseQuery = db
    .select(paymentWithNames)
    .from(paymentsTable)
    .leftJoin(membersTable, eq(paymentsTable.memberId, membersTable.id))
    .leftJoin(subscriptionsTable, eq(paymentsTable.subscriptionId, subscriptionsTable.id));

  let payments;
  let total: number;

  if (search) {
    payments = await baseQuery
      .where(ilike(membersTable.fullName, `%${search}%`))
      .limit(limit)
      .offset(offset);
    const [{ value }] = await db.select({ value: count() }).from(paymentsTable)
      .leftJoin(membersTable, eq(paymentsTable.memberId, membersTable.id))
      .where(ilike(membersTable.fullName, `%${search}%`));
    total = value;
  } else if (status) {
    payments = await baseQuery
      .where(eq(paymentsTable.status, status))
      .limit(limit)
      .offset(offset);
    const [{ value }] = await db.select({ value: count() }).from(paymentsTable).where(eq(paymentsTable.status, status));
    total = value;
  } else {
    payments = await baseQuery.limit(limit).offset(offset);
    const [{ value }] = await db.select({ value: count() }).from(paymentsTable);
    total = value;
  }

  res.json({ payments, total, page, limit });
});

router.post("/payments", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreatePaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [payment] = await db.insert(paymentsTable).values(parsed.data).returning();
  const [full] = await db
    .select(paymentWithNames)
    .from(paymentsTable)
    .leftJoin(membersTable, eq(paymentsTable.memberId, membersTable.id))
    .leftJoin(subscriptionsTable, eq(paymentsTable.subscriptionId, subscriptionsTable.id))
    .where(eq(paymentsTable.id, payment.id));
  res.status(201).json(full);
});

router.get("/payments/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = GetPaymentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [payment] = await db
    .select(paymentWithNames)
    .from(paymentsTable)
    .leftJoin(membersTable, eq(paymentsTable.memberId, membersTable.id))
    .leftJoin(subscriptionsTable, eq(paymentsTable.subscriptionId, subscriptionsTable.id))
    .where(eq(paymentsTable.id, params.data.id));
  if (!payment) {
    res.status(404).json({ error: "Payment not found" });
    return;
  }
  res.json(payment);
});

export default router;
