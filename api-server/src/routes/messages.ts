import { Router, type IRouter } from "express";
import { db, messagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateMessageBody,
  MarkMessageReadBody,
  MarkMessageReadParams,
  DeleteMessageParams,
  ListMessagesQueryParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/messages", requireAdmin, async (req, res): Promise<void> => {
  const params = ListMessagesQueryParams.safeParse(req.query);
  const readFilter = params.success ? params.data.read : undefined;

  let messages;
  if (readFilter === true) {
    messages = await db.select().from(messagesTable).where(eq(messagesTable.read, true)).orderBy(messagesTable.createdAt);
  } else if (readFilter === false) {
    messages = await db.select().from(messagesTable).where(eq(messagesTable.read, false)).orderBy(messagesTable.createdAt);
  } else {
    messages = await db.select().from(messagesTable).orderBy(messagesTable.createdAt);
  }
  res.json(messages);
});

router.post("/messages", async (req, res): Promise<void> => {
  const parsed = CreateMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [message] = await db.insert(messagesTable).values(parsed.data).returning();
  res.status(201).json(message);
});

router.patch("/messages/:id/read", requireAdmin, async (req, res): Promise<void> => {
  const params = MarkMessageReadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = MarkMessageReadBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [message] = await db
    .update(messagesTable)
    .set({ read: body.data.read })
    .where(eq(messagesTable.id, params.data.id))
    .returning();
  if (!message) {
    res.status(404).json({ error: "Message not found" });
    return;
  }
  res.json(message);
});

router.delete("/messages/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(messagesTable).where(eq(messagesTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Message not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
