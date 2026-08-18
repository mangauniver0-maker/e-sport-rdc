import { Router, type IRouter } from "express";
import { db, membersTable, paymentsTable, subscriptionsTable, messagesTable } from "@workspace/db";
import { eq, count, sum, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAdmin, async (_req, res): Promise<void> => {
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [{ totalMembers }] = await db
    .select({ totalMembers: count() })
    .from(membersTable);

  const [{ newMembersThisMonth }] = await db
    .select({ newMembersThisMonth: count() })
    .from(membersTable)
    .where(sql`${membersTable.createdAt} >= ${thisMonthStart}::timestamp`);

  const [{ totalRevenue }] = await db
    .select({ totalRevenue: sum(paymentsTable.amount) })
    .from(paymentsTable)
    .where(eq(paymentsTable.status, "completed"));

  const [{ activeSubscriptions }] = await db
    .select({ activeSubscriptions: count() })
    .from(membersTable)
    .where(eq(membersTable.status, "active"));

  const [{ unreadMessages }] = await db
    .select({ unreadMessages: count() })
    .from(messagesTable)
    .where(eq(messagesTable.read, false));

  const recentPayments = await db
    .select({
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
    })
    .from(paymentsTable)
    .leftJoin(membersTable, eq(paymentsTable.memberId, membersTable.id))
    .leftJoin(subscriptionsTable, eq(paymentsTable.subscriptionId, subscriptionsTable.id))
    .orderBy(sql`${paymentsTable.createdAt} DESC`)
    .limit(5);

  res.json({
    totalMembers,
    newMembersThisMonth,
    totalRevenue: Number(totalRevenue ?? 0),
    activeSubscriptions,
    unreadMessages,
    recentPayments,
  });
});

export default router;
