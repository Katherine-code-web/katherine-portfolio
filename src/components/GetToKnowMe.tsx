import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import type { ChatLink, ChatQuestion, Project, TopicIcon } from "../types";
import { onAskInChat } from "../lib/chat";
import { conversation, getProject, profile, projects } from "../lib/data";
import { prefersReducedMotion, scrollToSection, withViewTransition } from "../lib/motion";
import { Avatar } from "./Avatar";
import { DashboardCover } from "./dashboards/covers";
import { ProjectCover } from "./ProjectCover";
import { KindTag } from "./KindTag";

const PLAYED_KEY = "intro-played";
/** The conversation so far, kept for the session so it is still there after a visit to a case study. */
const THREAD_KEY = "chat-thread";

// Timings (ms). Nothing waits on them: every button works at once, and asking again finishes the last answer.
const AVATAR_IN = 350;
const OPEN_TYPING = 450;
const REPLY_TYPING = 420;
/** Between her messages: the next one types for a moment, then appears. */
const MESSAGE_GAP = 620;

const KATHERINE = "rounded-[20px] rounded-tl-md border border-rule bg-white px-[18px] py-3 text-[16px] leading-relaxed text-ink";
const YOU = "rounded-[20px] rounded-br-md border border-sage-line bg-sage-soft px-[18px] py-2.5 text-[15px] text-ink";

const byId = (id: string) => conversation.questions.find((q) => q.id === id);

function loadThread(): string[] {
  try {
    const ids = JSON.parse(sessionStorage.getItem(THREAD_KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string" && byId(id)) : [];
  } catch {
    return [];
  }
}
function saveThread(ids: string[]) {
  try {
    sessionStorage.setItem(THREAD_KEY, JSON.stringify(ids));
  } catch {
    /* private mode: the chat just starts fresh */
  }
}

function Typing() {
  return (
    <p className={`msg-in w-fit ${KATHERINE} py-4 leading-none`} aria-label="Loading the answer">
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

const chip =
  "msg-in min-h-10 rounded-full border border-rule bg-white px-3.5 py-2 text-left text-[14px] leading-snug text-ink transition-colors duration-200 hover:border-sage-deep hover:bg-sage-soft";
const textLink = "nav-link inline-flex min-h-11 items-center text-sm font-medium text-accent hover:text-accent-deep sm:min-h-0";

/** A small project card in the spotlight: preview, title, its key insight and number. */
function MiniProject({ p, lead, i }: { p: Project; lead?: boolean; i: number }) {
  const first = p.metrics.find((x) => x.value && x.label);
  // Never show the same number twice: skip the metric when the insight already states it.
  const m = lead && first && p.insight?.includes(first.value) ? undefined : first;
  return (
    <Link
      to={`/projects/${p.slug}`}
      style={{ animationDelay: `${i * 110}ms` }}
      className={`group msg-in flex overflow-hidden rounded-2xl border bg-white transition-[border-color,transform] duration-200 hover:-translate-y-0.5 ${
        lead ? "flex-col border-sage-line hover:border-sage-deep" : "items-stretch border-rule hover:border-brown"
      }`}
    >
      <div className={`card-media relative shrink-0 overflow-hidden bg-oat ${lead ? "aspect-[16/8]" : "w-24 sm:w-28"}`}>
        {lead ? (
          <ProjectCover project={p} />
        ) : p.cover ? (
          <img src={p.cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]" />
        ) : (
          p.dashboard && (
            <div className="absolute inset-0">
              <DashboardCover id={p.dashboard} />
            </div>
          )
        )}
      </div>
      <div className="min-w-0 p-4">
        {lead && <p className="font-hand text-xl text-sage-deep">★ The project behind this answer</p>}
        <p className={`font-serif leading-snug text-ink group-hover:text-accent ${lead ? "mt-1 text-xl" : "text-[17px]"}`}>{p.title}</p>
        {lead && p.insight && <p className="mt-1.5 text-sm leading-snug text-ink-soft">{p.insight}</p>}
        {m && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-soft">
            <span className="font-serif text-base tabular-nums text-ink">{m.value}</span>
            {lead && <span className="leading-snug">{m.label}</span>}
            <KindTag kind={m.kind} />
          </p>
        )}
        <p className="mt-2 text-[13px] font-medium text-accent">
          {p.dashboard ? "View dashboard" : "View case study"} <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
        </p>
      </div>
    </Link>
  );
}

/** Right-hand panel (below on phones): the work that backs up the current answer. */
function Spotlight({ q, n }: { q: ChatQuestion | null; n: number }) {
  if (!q) {
    const picks = projects.slice(0, 3);
    return (
      <div>
        <p className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">While you think</p>
        <p className="mt-1 font-hand text-hand text-accent">a few things I've built</p>
        <div className="mt-4 flex flex-col gap-3">
          {picks.map((p, i) => (
            <MiniProject key={p.slug} p={p} i={i} />
          ))}
        </div>
      </div>
    );
  }
  const lead = getProject(q.project);
  if (lead) {
    const more = q.category ? projects.filter((p) => p.slug !== lead.slug && p.categories.includes(q.category!)).slice(0, 2) : [];
    const inCategory = q.category ? projects.filter((p) => p.categories.includes(q.category!)).length : 0;
    return (
      <div key={n} className="flex flex-col gap-3">
        <MiniProject p={lead} lead i={0} />
        {more.map((p, i) => (
          <MiniProject key={p.slug} p={p} i={i + 1} />
        ))}
        {inCategory > 1 && (
          <button type="button" onClick={() => scrollToSection("projects")} className={`${textLink} self-start`}>
            See all {inCategory} {q.category} projects ↓
          </button>
        )}
      </div>
    );
  }
  if (q.target === "story") {
    const stops = (profile.timeline ?? []).filter((s) => s.title);
    return (
      <div key={n} className="msg-in rounded-2xl border border-rule bg-white p-5">
        <p className="font-hand text-xl text-sage-deep">★ The short version</p>
        <ol className="mt-3 space-y-3">
          {stops.map((s, i) => (
            <li key={s.title} className="msg-in flex gap-3" style={{ animationDelay: `${i * 100}ms` }}>
              <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-sage-deep" />
              <span>
                <span className="block font-serif text-[17px] leading-snug text-ink">{s.title}</span>
                <span className="block text-[13px] leading-snug text-ink-faint">{s.place}</span>
              </span>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => scrollToSection("story")} className={`${textLink} mt-3`}>
          Walk through the timeline ↓
        </button>
      </div>
    );
  }
  const links = (q.links ?? []).map((l) => ({ l, href: linkHref(l) })).filter((x) => x.href);
  return (
    <div key={n} className="flex flex-col gap-2.5">
      {links.map(({ l, href }, i) => (
        <a
          key={l}
          href={href}
          {...(l === "email" ? {} : { target: "_blank", rel: "noreferrer" })}
          style={{ animationDelay: `${i * 100}ms` }}
          className={`group msg-in flex min-h-14 items-center justify-between rounded-2xl border px-5 py-3 transition-colors duration-200 ${
            i === 0 ? "border-sage-line bg-sage-soft hover:border-sage-deep" : "border-rule bg-white hover:border-brown"
          }`}
        >
          <span className="font-serif text-lg text-ink">{linkLabel[l].replace(/ ↗$/, "")}</span>
          <span className="text-accent transition-transform duration-200 group-hover:translate-x-1" aria-hidden>
            {l === "email" ? "→" : "↗"}
          </span>
        </a>
      ))}
    </div>
  );
}

const icons: Record<TopicIcon, React.ReactNode> = {
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />,
  path: <path d="M5 19a2 2 0 1 0 0-.01M19 5a2 2 0 1 0 0-.01M7 19h7a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h7" />,
  award: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
    </>
  ),
  doc: <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />,
};

/** A topic: line icon, title, one-line description and an arrow. Selected: muted sage. */
function TopicCard({ q, compact, on, delay, onPick }: { q: ChatQuestion; compact: boolean; on: boolean; delay: number; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={on}
      style={{ animationDelay: `${delay}ms` }}
      className={`topic-card msg-in group flex w-full items-start gap-3 rounded-2xl border text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 ${
        compact ? "px-3.5 py-3" : "px-4 py-4"
      } ${on ? "border-sage-deep bg-sage-soft" : "border-rule bg-white hover:border-sage-deep hover:bg-sage-soft/50"}`}
    >
      {q.icon && (
        <svg viewBox="0 0 24 24" aria-hidden className="mt-0.5 size-5 shrink-0 text-sage-deep transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          {icons[q.icon]}
        </svg>
      )}
      <span className="min-w-0 flex-1">
        <span className={`block font-serif leading-snug text-ink ${compact ? "text-[15px]" : "text-[17px]"}`}>{q.title}</span>
        {!compact && q.description && <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">{q.description}</span>}
      </span>
      <span aria-hidden className="mt-0.5 text-accent transition-transform duration-200 group-hover:translate-x-1">
        →
      </span>
    </button>
  );
}

interface Exchange {
  id: string;
  /** Unique per ask, so asking the same question twice renders twice. */
  n: number;
}

/**
 * Get to Know Me: an interactive professional introduction. A short welcome, then six topics a recruiter
 * cares about (marketing, analytics, products, background, achievements, résumé). Picking one: the question
 * appears as the visitor's bubble, the avatar nods, a brief loading indicator, then up to three short messages
 * (experience and approach, a real project and her part, an invitation), the skills it shows, the evidence
 * beside it (staggered), and follow-up questions.
 * The grid below follows along (?category=) and marks the recommended project.
 * Every option works at once; asking again finishes the previous answer instantly.
 * The welcome plays once per session, and not on deep links or with reduced motion.
 */
export function GetToKnowMe({ onRecommend }: { onRecommend: (slug: string | null) => void }) {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  // A conversation from earlier in this session comes back as it was, without replaying.
  const [restored] = useState(() => loadThread().map((id, i) => ({ id, n: i + 1 })));
  const [opened, setOpened] = useState(() => restored.length > 0 || !shouldPlay(params, hash));
  const [typing, setTyping] = useState(false);
  const [thread, setThread] = useState<Exchange[]>(restored);
  // How many sentences of the latest answer are showing; Infinity once it's complete.
  const [shown, setShown] = useState(Infinity);
  const [nod, setNod] = useState(0);
  // The work shown beside the conversation; it follows the answer once Katherine starts replying.
  const [spot, setSpot] = useState<Exchange | null>(restored[restored.length - 1] ?? null);
  const timers = useRef<number[]>([]);
  const counter = useRef(restored.length);
  const scroller = useRef<HTMLDivElement>(null);
  const firstOption = useRef<HTMLDivElement>(null);
  const [areas, setAreas] = useState(false);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    const last = restored.length ? byId(restored[restored.length - 1].id) : undefined;
    if (last?.project) onRecommend(last.project);
    if (!opened) {
      later(() => setTyping(true), AVATAR_IN);
      later(() => {
        setTyping(false);
        setOpened(true);
      }, AVATAR_IN + OPEN_TYPING);
    }
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => saveThread(thread.map((x) => x.id)), [thread]);

  useEffect(() => {
    if (!opened) return;
    try {
      sessionStorage.setItem(PLAYED_KEY, "1");
    } catch {
      /* private mode: replaying is fine */
    }
  }, [opened]);

  // Keep the newest message in view. Desktop scrolls inside the thread; phones nudge the page,
  // but only while the chat is on screen, so a visitor who has scrolled away is never pulled back.
  useEffect(() => {
    const el = scroller.current;
    if (!el || thread.length === 0) return;
    if (thread === restored) {
      el.scrollTop = el.scrollHeight;
      return;
    }
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
    if (el.scrollHeight > el.clientHeight) {
      el.scrollTo({ top: el.scrollHeight, behavior });
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) el.lastElementChild?.scrollIntoView({ behavior, block: "nearest" });
  }, [thread, shown, typing]);

  function setCategory(category: string | null) {
    const next = new URLSearchParams(params);
    next.delete("tag");
    if (category) next.set("category", category);
    else next.delete("category");
    withViewTransition(() => setParams(next, { replace: true, preventScrollReset: true }));
  }

  const ask = useCallback(
    (q: ChatQuestion) => {
      clearTimers();
      setOpened(true);
      setAreas(false);
      const n = ++counter.current;
      setThread((t) => [...t, { id: q.id, n }].slice(-6));
      setNod((x) => x + 1);
      setCategory(q.category ?? null);
      onRecommend(q.project ?? null);
      const parts = q.reply.length;
      if (prefersReducedMotion()) {
        setTyping(false);
        setShown(Infinity);
        setSpot({ id: q.id, n });
        return;
      }
      setShown(0);
      setTyping(true);
      later(() => {
        setTyping(false);
        setShown(1);
        setSpot({ id: q.id, n });
      }, REPLY_TYPING);
      for (let s = 2; s <= parts; s++) later(() => setShown(s), REPLY_TYPING + (s - 1) * MESSAGE_GAP);
      later(() => setShown(Infinity), REPLY_TYPING + (parts - 1) * MESSAGE_GAP + 1);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params, onRecommend],
  );

  // The hero's quick questions arrive here.
  useEffect(
    () =>
      onAskInChat((id) => {
        const q = byId(id);
        if (q) ask(q);
      }),
    [ask],
  );

  function restart() {
    clearTimers();
    setTyping(false);
    setThread([]);
    setSpot(null);
    setShown(Infinity);
    setAreas(false);
    onRecommend(null);
    setCategory(null);
    firstOption.current?.querySelector<HTMLElement>("button")?.focus();
  }

  function browseAll() {
    restart();
    scrollToSection("projects");
  }

  const latest = thread.length ? byId(thread[thread.length - 1].id)! : null;
  const latestN = thread.length ? thread[thread.length - 1].n : 0;
  const asked = new Set(thread.map((x) => x.id));
  const topics = conversation.topics.map(byId).filter(Boolean) as ChatQuestion[];
  // Follow-ups for the latest answer that have not been asked yet.
  const next = latest ? ((latest.followUps ?? []).filter((id) => !asked.has(id)).map(byId).filter(Boolean) as ChatQuestion[]).slice(0, 3) : [];
  const avatarMotion = nod ? (nod % 2 ? "nod-a" : "nod-b") : !opened ? "avatar-float" : "";
  const answering = shown !== Infinity || typing;

  const topicGrid = (compact: boolean) => (
    <div role="group" aria-label="Topics" className={`grid gap-2.5 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {topics.map((q, i) => (
        <TopicCard key={q.id} q={q} compact={compact} on={latest?.id === q.id} delay={(compact ? 0 : opened ? 120 : AVATAR_IN + OPEN_TYPING) + i * 60} onPick={() => ask(q)} />
      ))}
    </div>
  );

  return (
    <section id="intro" aria-labelledby="intro-title" className="scroll-mt-6 py-12 sm:py-16">
      {/* Older links (#chat) still land here. */}
      <span id="chat" className="block scroll-mt-6" aria-hidden />
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="rounded-[28px] border border-rule bg-white/70 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex items-center gap-4">
              <div className="w-14 shrink-0">
                <div className={avatarMotion}>
                  <div className="avatar-in">
                    <Avatar shape="circle" />
                  </div>
                </div>
              </div>
              <div>
                <h2 id="intro-title" className="font-serif text-2xl leading-tight text-ink sm:text-[1.75rem]">
                  {conversation.title}
                </h2>
                <p className="text-sm text-ink-soft">{conversation.subtitle}</p>
              </div>
            </div>
            <p className="flex flex-wrap items-center gap-x-5 text-sm">
              {thread.length > 0 && (
                <button type="button" onClick={restart} className="inline-flex min-h-11 items-center text-ink-soft hover:text-ink">
                  ← Back to topics
                </button>
              )}
              <button type="button" onClick={() => scrollToSection("projects")} className="group inline-flex min-h-11 items-center font-medium text-accent hover:text-accent-deep">
                {conversation.browseAll.label} <span className="ml-1 inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
              </button>
            </p>
          </div>

          <div className={`mt-6 grid grid-cols-1 gap-8 ${thread.length ? "lg:grid-cols-[1.15fr_1fr] lg:gap-10" : ""}`}>
            <div className="flex min-w-0 flex-col">
              <div ref={scroller} aria-live="polite" className="flex flex-col gap-2.5 lg:max-h-[30rem] lg:overflow-y-auto lg:pr-2">
                <p className="sr-only">{conversation.opening}</p>
                {/* The welcome keeps its space from the start, so nothing below jumps. */}
                <div className="relative max-w-[40rem]" aria-hidden>
                  <p className={`${KATHERINE} ${opened ? "msg-in" : "invisible"}`}>{conversation.opening}</p>
                  {!opened && typing && (
                    <div className="absolute top-0 left-0">
                      <Typing />
                    </div>
                  )}
                </div>

                {thread.map((x, i) => {
                  const q = byId(x.id)!;
                  const isLatest = i === thread.length - 1;
                  const parts = q.reply;
                  const count = isLatest ? Math.min(shown, parts.length) : parts.length;
                  const old = !isLatest || thread === restored;
                  const done = count === parts.length && !(isLatest && typing);
                  return (
                    <div key={x.n} className="flex flex-col gap-2">
                      <p className={`${old ? "" : "msg-in"} mt-2 mb-1 max-w-[24rem] self-end ${YOU}`}>{q.question}</p>
                      {parts.slice(0, count).map((m, j) => (
                        <p key={j} className={`${old ? "" : "msg-in"} w-fit max-w-[34rem] ${KATHERINE} ${j > 0 ? "rounded-tl-[20px]" : ""}`}>
                          {m}
                        </p>
                      ))}
                      {isLatest && (typing || (count > 0 && count < parts.length)) && <Typing />}
                      {done && q.skills && q.skills.length > 0 && (
                        <p className={`${old ? "" : "msg-in"} flex flex-wrap items-center gap-1.5 pl-1 text-[12px] text-ink-faint`}>
                          <span className="mr-0.5 uppercase tracking-[0.12em]">Skills</span>
                          {q.skills.map((k) => (
                            <span key={k} className="rounded-full border border-sage-line bg-sage-soft/60 px-2.5 py-0.5 text-ink-soft">
                              {k}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div ref={firstOption} className={thread.length ? "mt-5 border-t border-rule pt-4" : "mt-6"}>
                {!latest ? (
                  topicGrid(false)
                ) : (
                  <>
                    {next.length > 0 && (
                      <>
                        <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">{answering ? "Up next" : "You could also ask"}</p>
                        <div key={latestN} role="group" aria-label="Follow-up questions" className="mt-2.5 flex flex-wrap gap-2">
                          {next.map((q, i) => (
                            <button key={q.id} type="button" onClick={() => ask(q)} style={{ animationDelay: `${500 + i * 80}ms` }} className={chip}>
                              {q.title ?? q.question}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    <p className="mt-2 flex flex-wrap items-center gap-x-5">
                      <button type="button" onClick={() => setAreas((x) => !x)} className={textLink} aria-expanded={areas}>
                        Explore another area {areas ? "↑" : "↓"}
                      </button>
                      <button type="button" onClick={browseAll} className={textLink}>
                        {conversation.browseAll.label} ↓
                      </button>
                    </p>
                    {areas && <div className="mt-3">{topicGrid(true)}</div>}
                  </>
                )}
              </div>
            </div>

            {thread.length > 0 && (
              <div className="min-w-0 lg:border-l lg:border-rule lg:pl-10">
                <Spotlight q={spot ? byId(spot.id)! : null} n={spot?.n ?? 0} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
