import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import type { ConversationChoice } from "../types";
import { conversation } from "../lib/data";
import { prefersReducedMotion } from "../lib/motion";

const PLAYED_KEY = "intro-played";

/** Scrolls to a section once the reply has had a moment to show. */
export function scrollToSection(id: string, delay = 0) {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }, delay);
}

/**
 * The homepage greeting: Katherine's intro types out once per session (about 3 s, skippable),
 * then quick replies filter the projects below or jump to a section.
 * It never blocks: everything it leads to is also on the page without it.
 * Arriving with ?category=, ?tag= or a #hash skips the typing.
 */
export function IntroConversation() {
  const intro = conversation.intro;
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const [play] = useState(() => {
    if (prefersReducedMotion() || params.has("category") || params.has("tag") || hash) return false;
    try {
      return sessionStorage.getItem(PLAYED_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [n, setN] = useState(play ? 0 : intro.length);
  const [thread, setThread] = useState<ConversationChoice | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const typing = n < intro.length;

  useEffect(() => {
    if (!play) return;
    timer.current = window.setInterval(() => {
      setN((x) => {
        const next = Math.min(intro.length, x + 2);
        if (next >= intro.length) window.clearInterval(timer.current);
        return next;
      });
    }, 22);
    return () => window.clearInterval(timer.current);
  }, [play, intro]);

  useEffect(() => {
    if (!typing) {
      try {
        sessionStorage.setItem(PLAYED_KEY, "1");
      } catch {
        /* private mode: replaying is fine */
      }
    }
  }, [typing]);

  function finish() {
    window.clearInterval(timer.current);
    setN(intro.length);
  }

  function choose(c: ConversationChoice) {
    finish();
    setThread(c);
    if (c.category !== undefined) {
      const next = new URLSearchParams(params);
      next.delete("tag");
      if (c.category) next.set("category", c.category);
      else next.delete("category");
      setParams(next, { replace: true, preventScrollReset: true });
      scrollToSection("projects", 650);
    } else if (c.target) {
      scrollToSection(c.target, 650);
    }
  }

  const current = params.get("category") ?? "";

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-h-11 items-center justify-between gap-4 text-xs text-ink-faint">
        <span>A quick hello, or skip straight to the work.</span>
        {typing && (
          <button type="button" onClick={finish} className="min-h-11 border border-rule px-3.5 text-ink hover:border-brown">
            Skip intro
          </button>
        )}
      </div>

      <div className="min-h-[11.5rem] border border-rule bg-white px-6 py-5 text-[17px] leading-relaxed text-ink">
        <p className="sr-only">{intro}</p>
        <p aria-hidden className="whitespace-pre-line">
          {intro.slice(0, n)}
          {typing && <span className="caret" />}
        </p>
      </div>

      {thread && (
        <div key={thread.id} className="rise flex flex-col gap-2.5" aria-live="polite">
          <p className="self-end bg-ink px-4 py-2.5 text-[15px] text-paper">{thread.label}</p>
          <p className="border border-rule bg-white px-6 py-4 leading-relaxed text-ink">{thread.reply}</p>
        </div>
      )}

      {!typing && (
        <div className="rise flex flex-wrap gap-2 pt-1" role="group" aria-label="What would you like to explore?">
          {conversation.choices.map((c) => {
            const on = thread?.id === c.id || (!thread && c.category !== undefined && c.category !== "" && c.category === current);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => choose(c)}
                className={`min-h-11 border px-4 text-sm transition-colors ${
                  on ? "border-ink bg-ink text-paper" : "border-brown text-ink hover:bg-oat"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
