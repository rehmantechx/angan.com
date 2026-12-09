// Chat API route for the Anngan website chatbot.
// Server side only. The provider API key is read only from
// process.env.TOKENHARBOR_API_KEY, never hardcoded, never logged,
// never returned to the client. When the key is not set, the chat
// answers with a polite message pointing to the office phone.
// Upstream failures always answer HTTP 200 with a polite retry
// message, never the upstream error body or status.
//
// TRAINING 9 Dec 2026: the model is fed the full website knowledge
// from lib/chatTraining.ts (all listings, all projects with full
// payment plans, all services, societies guide, city gateway,
// office contact) built from the same real data files the site
// itself uses, so it answers from the site data only and never
// invents a fact. The widget shows plain text only, so replies are
// forced to plain text twice: once by the system prompt rule, and
// once by sanitizePlainText() on every model reply before it is
// returned.
import { NextResponse } from "next/server";
import { buildDataSummary, sanitizePlainText, SYSTEM_PROMPT } from "../../../lib/chatTraining";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NOT_SET_UP_REPLY =
  "Sorry, the chat is not set up yet. Please call our office on +92 3008523399 and we will help you.";
const RETRY_REPLY =
  "Sorry, I could not reach the chat just now. Please try again in a moment, or call our office on +92 3008523399.";
const BAD_INPUT_REPLY = "Please send a message to chat with us.";

const MAX_MESSAGES = 30;
const MAX_CONTENT_CHARS = 4000;
const UPSTREAM_TIMEOUT_MS = 60000;

type ChatMessage = { role: "user" | "assistant"; content: string };

function isValidMessages(value: unknown): value is ChatMessage[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_MESSAGES) return false;
  for (const m of value) {
    if (!m || typeof m !== "object") return false;
    const msg = m as { role?: unknown; content?: unknown };
    if (msg.role !== "user" && msg.role !== "assistant") return false;
    if (typeof msg.content !== "string") return false;
    if (msg.content.length > MAX_CONTENT_CHARS) return false;
    if (msg.content.trim().length === 0) return false;
  }
  return true;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: BAD_INPUT_REPLY }, { status: 400 });
  }

  const messages = (body as { messages?: unknown } | null)?.messages;
  if (!isValidMessages(messages)) {
    return NextResponse.json({ error: BAD_INPUT_REPLY }, { status: 400 });
  }

  const apiKey = (process.env.TOKENHARBOR_API_KEY || "").trim();
  if (!apiKey) {
    return NextResponse.json({ reply: NOT_SET_UP_REPLY });
  }

  const summary = await buildDataSummary();
  const systemContent = summary
    ? `${SYSTEM_PROMPT}\n\nReal site data (use only this):\n${summary}`
    : SYSTEM_PROMPT;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const res = await fetch("https://tokenharbor.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "mimo-v2.6-flash:free",
        messages: [{ role: "system", content: systemContent }, ...messages],
        temperature: 0.3,
        max_tokens: 300,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      console.error("chat upstream error");
      return NextResponse.json({ reply: RETRY_REPLY });
    }

    let data: unknown;
    try {
      data = await res.json();
    } catch {
      console.error("chat upstream error");
      return NextResponse.json({ reply: RETRY_REPLY });
    }

    const text = (data as { choices?: { message?: { content?: unknown } }[] })
      ?.choices?.[0]?.message?.content;
    if (typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json({ reply: RETRY_REPLY });
    }
    const plain = sanitizePlainText(text);
    return NextResponse.json({ reply: plain.length > 0 ? plain : RETRY_REPLY });
  } catch {
    console.error("chat upstream error");
    return NextResponse.json({ reply: RETRY_REPLY });
  } finally {
    clearTimeout(timer);
  }
}
