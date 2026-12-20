import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import type { ChatLink, ChatQuestion } from "../types";
import { conversation, getProject, profile, projects } from "../lib/data";
import { prefersReducedMotion, scrollToSection } from "../lib/motion";
import { Avatar } from "./Avatar";
import { DashboardCover } from "./dashboards/covers";
import { Highlight } from "./Highlight";

const PLAYED_KEY = "intro-played";

// Timings (ms): the opening line lands in about 1 s.
const AVATAR_IN = 350;
const TYPING = 500;
const REPLY_TYPING = 450;

const KATHERINE = "rounded-[20px] rounded-tl-md border border-rule bg-white px-[18px] py-3 text-[16px] leading-relaxed text-ink sm:text-[17px]";

function Typing() {
  return (
    <p className={`msg-in w-fit ${KATHERINE} py-4 leading-none`} aria-label="Katherine is typing">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </p>
  );
}

function shouldPlay(params: URLSearchParams, hash: string) {
  if (prefersReducedMotion() || params.has("category") || params.has("tag") || hash) return false;
  try {
    return sessionStorage.getItem(PLAYED_KEY) !== "1";
  } catch {
    return true;
  }
}

const linkLabel: Record<ChatLink, string> = { resume: "Résumé (PDF) ↗", linkedin: "LinkedIn ↗", email: "Email me" };
function linkHref(l: ChatLink) {
  if (l === "resume") return profile.links.resume;
  if (l === "linkedin") return profile.links.linkedin;
  return profile.email ? `mailto:${profile.email}` : undefined;
}

const textLink = "nav-link inline-flex min-h-11 items-center text-sm font-medium text-accent hover:text-accent-deep sm:min-h-0";

/** What follows Katherine's answer: the project that backs it up, a section to read, or contact links. */
function Spotlight({ q, onAgain }: { q: ChatQuestion; onAgain: () => void }) {
  const p = getProject(q.project);
  const headline = p?.metrics.find((m) => m.value && m.label);
  const inCategory = q.category ? projects.filter((x) => x.categories.includes(q.category!)).length : 0;
  const links = (q.links ?? []).map((l) => ({ l, href: linkHref(l) })).filter((x) => x.href);

  return (
    <div className="msg-in mt-4" style={{ animationDelay: "120ms" }}>
      {p && (
        <div className="overflow-hidden rounded-2xl border border-sage-line bg-white">
          <Link to={`/projects/${p.slug}`} className="group flex flex-col sm:flex-row">
            <div className="card-media aspect-[16/9] overflow-hidden bg-oat sm:aspect-auto sm:w-44 sm:shrink-0">
              {p.cover ? (
                <img src={p.cover} alt="" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]" />
              ) : (
                p.dashboard && <DashboardCover id={p.dashboard} />
              )}
            </div>
            <div className="min-w-0 p-4 sm:p-5">
              <p className="font-hand text-xl text-sage-deep">★ The project that answers it</p>
              <p className="mt-1 font-serif text-xl leading-snug text-ink group-hover:text-accent">{p.title}</p>
              {headline && (
                <p className="mt-2 text-sm leading-snug text-ink-soft">
                  <Highlight className="font-serif text-lg tabular-nums text-ink">{headline.value}</Highlight> {headline.label}
                </p>
              )}
              <p className="mt-3 text-sm font-medium text-accent">
                Open the case study <span className="card-arrow inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
              </p>
            </div>
          </Link>
        </div>
      )}

      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
        {q.category && inCategory > 1 && (
          <button type="button" onClick={() => scrollToSection("projects")} className={textLink}>
            See all {inCategory} {q.category} projects ↓
          </button>
        )}
        {q.target && (
          <button type="button" onClick={() => scrollToSection(q.target!)} className={textLink}>
            Walk through it ↓
          </button>
        )}
        {links.map(({ l, href }) => (
          <a key={l} href={href} {...(l === "email" ? {} : { target: "_blank", rel: "noreferrer" })} className={textLink}>
            {linkLabel[l]}
          </a>
        ))}
        <button type="button" onClick={onAgain} className="inline-flex min-h-11 items-center text-sm text-ink-soft hover:text-ink sm:min-h-0">
          ↺ Ask something else
        </button>
      </p>
    </div>
  );
}

/**
 * Coffee chat with Katherine: one opening line, then six questions a recruiter might ask.
 * Asking: the visitor's bubble, a nod, typing, her answer, then the project that backs it up.
 * The project grid below filters to the question's category (?category=) and marks that project,
 * so the chat and the work stay in step. Questions work from the first frame; nothing waits.
 * The opening plays once per session, and not on deep links or with reduced motion.
 */
export function CoffeeChat({ onRecommend }: { onRecommend: (slug: string | null) => void }) {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const [opened, setOpened] = useState(() => !shouldPlay(params, hash));
  const [typing, setTyping] = useState(false);
  const [asked, setAsked] = useState<ChatQuestion | null>(null);
  const [answered, setAnswered] = useState(false);
  const [nod, setNod] = useState(0);
  const timers = useRef<number[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  // On narrow screens the answer sits below the questions: bring it into view once it lands.
  const reveal = () =>
    window.requestAnimationFrame(() => answer.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" }));

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    if (!opened) {
      later(() => setTyping(true), AVATAR_IN);
      later(() => {
        setTyping(false);
        setOpened(true);
      }, AVATAR_IN + TYPING);
    }
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!opened) return;
    try {
      sessionStorage.setItem(PLAYED_KEY, "1");
    } catch {
      /* private mode: replaying is fine */
    }
  }, [opened]);

  function setCategory(category: string | null) {
    const next = new URLSearchParams(params);
    next.delete("tag");
    if (category) next.set("category", category);
    else next.delete("category");
    setParams(next, { replace: true, preventScrollReset: true });
  }

  function ask(q: ChatQuestion) {
    clearTimers();
    setOpened(true);
    setAsked(q);
    setAnswered(false);
    setNod((n) => n + 1);
    // The grid follows the question: its category, or every project for questions about her.
    setCategory(q.category ?? null);
    onRecommend(q.project ?? null);
    if (prefersReducedMotion()) {
      setTyping(false);
      setAnswered(true);
      reveal();
      return;
    }
    setTyping(true);
    later(() => {
      setTyping(false);
      setAnswered(true);
      window.setTimeout(reveal, 150);
    }, REPLY_TYPING);
  }

  function again() {
    clearTimers();
    setTyping(false);
    setAsked(null);
    setAnswered(false);
    onRecommend(null);
    list.current?.querySelector<HTMLElement>("button")?.focus();
  }

  function browseAll() {
    again();
    setCategory(null);
    scrollToSection("projects");
  }

  const avatarMotion = nod ? (nod % 2 ? "nod-a" : "nod-b") : !opened ? "avatar-float" : "";
  const first = profile.name.split(" ")[0];

  return (
    <section id="chat" aria-labelledby="chat-title" className="scroll-mt-6 py-14 sm:py-16">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="rounded-[28px] border border-rule bg-white/70 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-14 shrink-0">
                <div className={avatarMotion}>
                  <div className="avatar-in">
                    <Avatar shape="circle" />
                  </div>
                </div>
                <span
                  aria-hidden
                  className={`absolute right-0 bottom-0.5 size-3.5 rounded-full border-2 border-white bg-sage transition-opacity duration-200 ${typing ? "opacity-100" : "opacity-50"}`}
                />
              </div>
              <div>
                <h2 id="chat-title" className="font-serif text-2xl leading-tight text-ink sm:text-[1.75rem]">
                  {conversation.title}
                </h2>
                <p className="text-sm text-ink-faint" aria-hidden>
                  {typing ? `${first} is typing…` : "Pick a question. Skip anytime."}
                </p>
              </div>
            </div>
            <button type="button" onClick={browseAll} className="group inline-flex min-h-11 items-center text-sm font-medium text-accent hover:text-accent-deep">
              {conversation.browseAll.label} <span className="ml-1 inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
            <div>
              <p className="sr-only">{conversation.opening}</p>
              {/* The opening keeps its space from the start, so the questions never jump. */}
              <div className="relative max-w-[30rem]" aria-hidden>
                <p className={`${KATHERINE} ${opened ? "msg-in" : "invisible"}`}>{conversation.opening}</p>
                {!opened && typing && (
                  <div className="absolute top-0 left-0">
                    <Typing />
                  </div>
                )}
              </div>

              <div ref={list} role="group" aria-label="Questions to ask Katherine" className="mt-5 flex flex-col gap-2">
                {conversation.questions.map((q, i) => {
                  const on = asked?.id === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => ask(q)}
                      style={{ animationDelay: `${150 + i * 60}ms` }}
                      className={`ask msg-in flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-snug text-ink ${
                        on ? "border-sage-deep bg-sage-soft" : "border-rule bg-white hover:border-brown hover:bg-paper"
                      }`}
                    >
                      <span>{q.question}</span>
                      <span className="ask-arrow shrink-0 text-accent" aria-hidden>
                        →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div ref={answer} aria-live="polite" className="min-w-0 scroll-mb-6 lg:border-l lg:border-rule lg:pl-10">
              {!asked ? (
                <div className="flex h-full min-h-40 flex-col justify-center rounded-2xl border border-dashed border-rule p-6 text-ink-faint lg:border-0 lg:p-0">
                  <p className="font-hand text-hand text-accent">
                    <span className="hidden lg:inline">← </span>
                    <span className="lg:hidden">↑ </span>
                    pick one, I'll answer here
                  </p>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed">…and show you the project that proves it. The work below follows along.</p>
                </div>
              ) : (
                <div key={asked.id + nod} className="flex flex-col">
                  <p className="msg-in max-w-[24rem] self-end rounded-[20px] rounded-br-md border border-sage-line bg-sage-soft px-[18px] py-2.5 text-[15px] text-ink">
                    {asked.question}
                  </p>
                  <div className="mt-3">
                    {typing && !answered && <Typing />}
                    {answered && (
                      <>
                        <p className={`msg-in ${KATHERINE}`}>{asked.reply}</p>
                        <Spotlight q={asked} onAgain={again} />
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
