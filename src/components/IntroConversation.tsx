import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import type { ConversationChoice } from "../types";
import { conversation, profile } from "../lib/data";
import { prefersReducedMotion } from "../lib/motion";
import { Avatar } from "./Avatar";
import { TopicIcon } from "./TopicIcon";

const PLAYED_KEY = "intro-played";

// Timings (ms). The whole greeting runs about 3 s.
const AVATAR_IN = 350;
const TYPING = 380;
const GAP = 240;
const REPLY_TYPING = 450;

/** Scrolls to a section, after an optional pause so a reply can be read first. */
export function scrollToSection(id: string, delay = 0) {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }, delay);
}

const BUBBLE_K = "rounded-[20px] rounded-bl-md border border-rule bg-white px-[18px] py-3 text-[17px] leading-relaxed text-ink";

function TypingBubble({ className = "" }: { className?: string }) {
  return (
    <p className={`msg-in rounded-[20px] rounded-bl-md border border-rule bg-white px-[18px] py-4 leading-none ${className}`} aria-label="Katherine is typing">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </p>
  );
}

interface Bubble {
  from: "katherine" | "you";
  text: string;
}

function shouldPlay(params: URLSearchParams, hash: string) {
  if (prefersReducedMotion() || params.has("category") || params.has("tag") || hash) return false;
  try {
    return sessionStorage.getItem(PLAYED_KEY) !== "1";
  } catch {
    return true;
  }
}

/**
 * Katherine's greeting: short messages with a typing indicator, then topic cards.
 * The cards, "Browse all" and "Skip intro" work from the first frame; nothing waits on the animation.
 * Picking a topic: the visitor's bubble, a nod from the avatar, typing, Katherine's reply,
 * then the projects below filter (?category=) and scroll into view.
 * The greeting plays once per session, and not at all on deep links or with reduced motion.
 */
export function IntroConversation() {
  const messages = conversation.messages;
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const [shown, setShown] = useState(() => (shouldPlay(params, hash) ? 0 : messages.length));
  const [typing, setTyping] = useState(false);
  const [thread, setThread] = useState<Bubble[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [nod, setNod] = useState(0);
  const timers = useRef<number[]>([]);
  const playing = shown < messages.length;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  const play = useCallback(() => {
    clearTimers();
    setShown(0);
    let t = AVATAR_IN;
    messages.forEach((_, i) => {
      later(() => setTyping(true), t);
      t += TYPING;
      later(() => {
        setTyping(false);
        setShown(i + 1);
      }, t);
      t += GAP;
    });
  }, [messages]);

  useEffect(() => {
    if (shown === 0) play();
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!playing) {
      try {
        sessionStorage.setItem(PLAYED_KEY, "1");
      } catch {
        /* private mode: replaying is fine */
      }
    }
  }, [playing]);

  function skip() {
    clearTimers();
    setTyping(false);
    setShown(messages.length);
  }

  function respond(label: string, reply: string, after: () => void) {
    skip();
    setThread([{ from: "you", text: label }]);
    setNod((n) => n + 1);
    const reduced = prefersReducedMotion();
    if (reduced) {
      setThread([
        { from: "you", text: label },
        { from: "katherine", text: reply },
      ]);
      after();
      return;
    }
    setTyping(true);
    later(() => {
      setTyping(false);
      setThread([
        { from: "you", text: label },
        { from: "katherine", text: reply },
      ]);
      after();
    }, REPLY_TYPING);
  }

  function setCategory(category: string | null) {
    const next = new URLSearchParams(params);
    next.delete("tag");
    if (category) next.set("category", category);
    else next.delete("category");
    setParams(next, { replace: true, preventScrollReset: true });
  }

  function choose(c: ConversationChoice) {
    setPicked(c.id);
    respond(c.label, c.reply, () => {
      if (c.category) {
        setCategory(c.category);
        scrollToSection("projects", 700);
      } else if (c.target) {
        scrollToSection(c.target, 700);
      }
    });
  }

  function browseAll() {
    setPicked(null);
    respond(conversation.browseAll.label, conversation.browseAll.reply, () => {
      setCategory(null);
      scrollToSection("projects", 700);
    });
  }

  function reset() {
    setThread([]);
    setPicked(null);
    setCategory(null);
    if (prefersReducedMotion()) return;
    play();
  }

  const current = params.get("category");
  const avatarMotion = nod ? (nod % 2 ? "nod-a" : "nod-b") : playing ? "avatar-float" : "";

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative w-14 shrink-0">
            <div className={avatarMotion}>
              <div className="avatar-in">
                <Avatar shape="circle" />
              </div>
            </div>
            <span
              aria-hidden
              className={`absolute right-0 bottom-0.5 size-3.5 rounded-full border-2 border-paper bg-sage transition-opacity duration-200 ${typing ? "opacity-100" : "opacity-60"}`}
            />
          </div>
          <div className="leading-tight">
            <p className="font-medium text-ink">{profile.name.replace(/\s*\(.*?\)/, "")}</p>
            <p className="text-xs text-ink-faint" aria-hidden>
              {typing ? "typing…" : "A short hello · skip anytime"}
            </p>
          </div>
        </div>
        {playing ? (
          <button type="button" onClick={skip} className="min-h-11 rounded-full border border-rule px-4 text-sm text-ink hover:border-brown">
            Skip intro
          </button>
        ) : (
          thread.length > 0 && (
            <button type="button" onClick={reset} className="min-h-11 rounded-full border border-rule px-4 text-sm text-ink hover:border-brown">
              ↺ Start over
            </button>
          )
        )}
      </div>

      <p className="sr-only">{messages.join(" ")}</p>
      {/* Every message keeps its space from the start, so the cards below never jump. */}
      <div className="flex flex-col gap-2" aria-hidden>
        {messages.map((m, i) => (
          <div key={i} className="relative max-w-[30rem] self-start">
            <p className={`${BUBBLE_K} ${i < shown ? "msg-in" : "invisible"}`}>{m}</p>
            {typing && i === shown && <TypingBubble className="absolute top-0 left-0" />}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2" aria-live="polite">
        {thread.map((b, i) =>
          b.from === "you" ? (
            <p key={i} className="msg-in max-w-[24rem] self-end rounded-[20px] rounded-br-md border border-sage-line bg-sage-soft px-[18px] py-2.5 text-[15px] text-ink">
              {b.text}
            </p>
          ) : (
            <p key={i} className={`msg-in max-w-[30rem] self-start ${BUBBLE_K}`}>
              {b.text}
            </p>
          ),
        )}
        {typing && !playing && <TypingBubble className="self-start" />}
      </div>

      <div className="mt-1 grid grid-cols-2 gap-2.5 sm:gap-3" role="group" aria-label="What brings you here today?">
        {conversation.choices.map((c, i) => {
          const on = picked === c.id || (!picked && !!c.category && c.category === current);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => choose(c)}
              style={{ animationDelay: `${120 + i * 70}ms` }}
              className={`topic-card msg-in flex min-h-[7.5rem] flex-col gap-1.5 rounded-2xl border p-3.5 text-left sm:p-[18px] ${
                on ? "border-sage-deep bg-sage-soft" : "border-rule bg-white hover:border-brown"
              }`}
            >
              <span className="flex w-full items-center justify-between text-accent">
                <TopicIcon name={c.icon} className="topic-icon size-[26px]" />
                <span className="topic-arrow" aria-hidden>
                  →
                </span>
              </span>
              <span className="mt-1 text-sm font-semibold leading-snug text-ink sm:text-[15px]">{c.label}</span>
              <span className="text-[13px] leading-snug text-ink-soft sm:text-sm">{c.description}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={browseAll}
        className="group min-h-11 self-start text-sm font-medium text-accent hover:text-accent-deep"
      >
        {conversation.browseAll.label}{" "}
        <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
      </button>
    </div>
  );
}
