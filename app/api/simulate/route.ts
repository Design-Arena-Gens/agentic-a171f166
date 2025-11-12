import { NextResponse } from "next/server";
import { z } from "zod";
import { generateAgentReply } from "@/lib/agent";

const bodySchema = z.object({
  message: z.string().min(1, "Message is required"),
  contextPrompt: z.string().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1)
      })
    )
    .optional(),
  locale: z.string().optional()
});

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { message, contextPrompt, history, locale } = parsed.data;
  const result = await generateAgentReply({
    message,
    contextPrompt,
    chatHistory: history,
    locale,
    channel: "web"
  });

  return NextResponse.json(result);
}
