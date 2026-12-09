"use client";

import { useEffect, useRef, useState } from "react";

type ChatMessage = { role: "user" | "assistant"; content: string };

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Hello, I am Anngan's assistant. Ask me about our properties and projects, or call our office on +92 3008523399.",
};

const FALLBACK_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Sorry, I could not reach the chat just now. Please try again, or call our office on +92 3008523399.",
};

const MAX_MESSAGES = 30;

// Friendly robot face drawn from shapes, no image file.
function RobotFace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <line x1="32" y1="8" x2="32" y2="16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="6" r="4" fill="#F5A623" />
      <circle cx="32" cy="6" r="7" fill="#F5A623" opacity="0.35" />
      <rect x="10" y="16" width="44" height="38" rx="14" fill="#fff" />
      <rect x="10" y="16" width="44" height="38" rx="14" fill="none" stroke="#DD3333" strokeWidth="2" />
      <circle cx="23" cy="33" r="5" fill="#F5A623" />
      <circle cx="23" cy="33" r="8" fill="#F5A623" opacity="0.3" />
      <circle cx="41" cy="33" r="5" fill="#F5A623" />
      <circle cx="41" cy="33" r="8" fill="#F5A623" opacity="0.3" />
      <path d="M24 44 Q32 50 40 44" stroke="#004274" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="10" cy="34" r="3" fill="#fff" />
      <circle cx="54" cy="34" r="3" fill="#fff" />
    </svg>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [waiting, setWaiting] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, waiting, open]);

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || waiting) return;

    const userMessage: ChatMessage = { role: "user", content: text };
    const nextMessages = [...messages, userMessage].slice(-MAX_MESSAGES);
    setMessages(nextMessages);
    setInput("");
    setWaiting(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = (await res.json()) as { reply?: unknown };
      const reply =
        typeof data.reply === "string" && data.reply.trim().length > 0
          ? data.reply
          : FALLBACK_MESSAGE.content;
      const replyMessage: ChatMessage = { role: "assistant", content: reply };
      setMessages((prev) => [...prev, replyMessage].slice(-MAX_MESSAGES));
    } catch {
      setMessages((prev) => [...prev, FALLBACK_MESSAGE].slice(-MAX_MESSAGES));
    } finally {
      setWaiting(false);
    }
  }

  return (
    <>
      {open && (
        <div
          className="fixed bottom-[92px] right-5 z-50 flex w-[340px] max-w-[92vw] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          style={{ height: "480px", maxHeight: "70vh" }}
          role="dialog"
          aria-label="Chat with Anngan"
        >
          <div className="flex items-center gap-3 bg-[#DD3333] px-4 py-3 text-white">
            <RobotFace className="h-9 w-9 shrink-0" />
            <span className="flex-1 text-base font-semibold">Chat with Anngan</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full px-2 py-1 text-xl leading-none hover:bg-white/20"
            >
              &times;
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "bg-[#004274] text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {waiting && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl bg-gray-100 px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                    style={{ animationDelay: "0.15s" }}
                  />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                    style={{ animationDelay: "0.3s" }}
                  />
                </div>
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-gray-200 p-3">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={waiting}
              placeholder="Type your message..."
              aria-label="Type your message"
              className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#DD3333] disabled:bg-gray-100"
            />
            <button
              type="submit"
              disabled={waiting || input.trim().length === 0}
              className="shrink-0 rounded-full bg-[#DD3333] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c22b2b] disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open chat with Anngan"
          className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#DD3333] shadow-lg transition-colors hover:bg-[#c22b2b]"
        >
          <RobotFace className="h-10 w-10" />
        </button>
      )}
    </>
  );
}
