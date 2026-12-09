// Chat API route for the Anngan website chatbot.
// Server side only. The provider API key is read only from
// process.env.TOKENHARBOR_API_KEY, never hardcoded, never logged,
// never returned to the client. When the key is not set, the chat
// answers with a polite message pointing to the office phone.
// Upstream failures always answer HTTP 200 with a polite retry
// message, never the upstream error body or status.
import { NextResponse } from "next/server";
import { getPublicListings, getProjects, getSettings } from "../../../lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NOT_SET_UP_REPLY =
  "Sorry, the chat is not set up yet. Please call our office on +92 3008523399 and we will help you.";
const RETRY_REPLY =
  "Sorry, I could not reach the chat just now. Please try again in a moment, or call our office on +92 3008523399.";
const BAD_INPUT_REPLY = "Please send a message to chat with us.";

const SYSTEM_PROMPT =
  "You are Anngan's helpful real estate assistant on anngan.com. Use simple, short English. Answer only about Anngan, its properties, projects, and contact info. Use ONLY the real site data given below. Never invent a listing, price, project, or contact detail. If you do not know something, say so plainly and give the office phone +92 3008523399. Office: 98D, Commercial Broadway, DHA Phase 8, Lahore. Phone +92 3008523399. WhatsApp +92 3008523399. Email cheema73@gmail.com. Projects: MGH Pakistan at Mangla (Platinum partner, lake view housing, Zamindar and Affidavit files, call office for today's rate), Al Ghani Garden Phase 7 Lahore (Olive and East Block residential plots, payment plans on the project page), Global Homes Lahore, Pak China Grain Market, Kashmir Modern City. All listings on the site are marked Sold out unless the office confirms otherwise; always tell the visitor to call the office to confirm price and availability before visiting or paying anything. Never ask for payment, bank, or identity details.";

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

// Compact real site data for the model: first 20 listings and all
// projects, plus office contact from settings. Any read failure is
// swallowed here so the chat still works on the fixed prompt alone.
async function buildDataSummary(): Promise<string> {
  try {
    const [listings, projects, settings] = await Promise.all([
      getPublicListings(),
      getProjects(),
      getSettings(),
    ]);
    const lines: string[] = [];
    for (const l of listings.slice(0, 20)) {
      lines.push(`Listing: ${l.title} | City: ${l.city} | Price: ${l.price} | Status: ${l.status}`);
    }
    for (const p of projects) {
      lines.push(`Project: ${p.name} | City: ${p.city} | Status: ${p.status || "Available"}`);
    }
    if (settings) {
      const contact = [settings.address, settings.phone, settings.email].filter(Boolean).join(" | ");
      if (contact) lines.push(`Office contact: ${contact}`);
    }
    if (lines.length === 0) return "";
    return lines.join("\n");
  } catch {
    return "";
  }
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
        max_tokens: 1000,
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
    return NextResponse.json({ reply: text });
  } catch {
    console.error("chat upstream error");
    return NextResponse.json({ reply: RETRY_REPLY });
  } finally {
    clearTimeout(timer);
  }
}
