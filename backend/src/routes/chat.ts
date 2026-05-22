import { Router, Request, Response } from "express";
import { z } from "zod";
import { runAgent } from "../agent/agent";

export const chatRouter = Router();

const ChatRequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "model"]),
      content: z.string(),
    })
  ),
});

chatRouter.post("/", async (req: Request, res: Response) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  try {
    const result = await runAgent(parsed.data.messages);
    res.json(result);
  } catch (err) {
    console.error("Agent error:", err);
    res.status(500).json({ error: "Agent failed to respond" });
  }
});
