// Scroll reveal, 5 Dec 2026 (user order: light animations, but not
// so much that the site slows down). A main section fades in and
// rises very slightly (16px) when it comes into view, over 0.6s,
// once only. Pure opacity + transform, GPU friendly, no library,
// one IntersectionObserver per section, no scroll listener, no
// animation loop.
//
// Robustness: the hidden state is only ever applied by JavaScript
// after mount (state "hidden"), so content is never stuck invisible
// if JS or the observer fails. If the section is already in view on
// load, or the user has scrolled past it, it shows at once with no
// hiding. If IntersectionObserver is missing, it shows at once.
// Reduced motion shows everything at once with no animation (the
// CSS media query forces it too, so the two agree).
"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealState = "pending" | "hidden" | "visible";

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RevealState>("pending");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("visible");
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      setState("visible");
      return;
    }
    // Already in view, or already scrolled past: show at once.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setState("visible");
      return;
    }
    setState("hidden");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            setState("visible");
            io.disconnect();
          }
        }
      },
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const cls = [
    "reveal",
    state === "hidden" ? "reveal-hidden" : "",
    state === "visible" ? "reveal-visible" : "",
    className || "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div ref={ref} className={cls}>
      {children}
    </div>
  );
}
