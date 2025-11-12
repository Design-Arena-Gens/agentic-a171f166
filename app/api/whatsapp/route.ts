import { NextResponse } from "next/server";
import { generateAgentReply } from "@/lib/agent";
import { validateTwilioSignature } from "@/lib/twilio";

export const runtime = "nodejs";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function POST(request: Request) {
  const cloned = request.clone();
  const formData = await cloned.formData();

  const params: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string") {
      params[key] = value;
    }
  });

  const requestUrl = new URL(request.url);
  const baseUrl = `${requestUrl.origin}${requestUrl.pathname}${requestUrl.search}`;

  if (
    !validateTwilioSignature({
      url: baseUrl,
      params,
      headers: request.headers
    })
  ) {
    return NextResponse.json(
      { error: "Invalid Twilio signature" },
      { status: 403 }
    );
  }

  const incomingMessage = params.Body || "";
  const locale = params.Locale || params.FromCountry || undefined;

  const { reply, usedFallback } = await generateAgentReply({
    message: incomingMessage,
    chatHistory: params.WaId
      ? [
          {
            role: "user",
            content: incomingMessage
          }
        ]
      : undefined,
    channel: "whatsapp",
    locale
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(
    reply
  )}</Message></Response>`;

  const headers = new Headers({
    "Content-Type": "application/xml"
  });

  if (usedFallback) {
    headers.set("X-Agent-Fallback", "true");
  }

  return new NextResponse(xml, {
    status: 200,
    headers
  });
}
