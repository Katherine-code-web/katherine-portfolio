import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { HighlightStat } from "../types";
import { conversation, profile } from "../lib/data";
import { prefersReducedMotion, scrollToSection, useCountUp, useInView } from "../lib/motion";
import { Avatar } from "./Avatar";
import { KindTag } from "./KindTag";

const link = "nav-link text-accent hover:text-accent-deep";

/** A loose pen loop around the last word of the heading, drawn once after the heading lands. */
function PenCircle() {
  return (
    <svg viewBox="0 0 320 110" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute -inset-x-[0.28em] -inset-y-[0.2em] h-[calc(100%+0.4em)] w-[calc(100%+0.56em)] overflow-visible">
      <path
        className="pen"
        style={{ animationDelay: "650ms" }}
        pathLength={1}
        d="M28 62 C 16 22, 140 4, 242 12 S 332 52, 300 84 S 118 110, 38 90 S 8 50, 72 26"
        fill="none"
        stroke="var(--color-brown)"
        strokeWidth="2.4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Stat({ stat, start }: { stat: HighlightStat; start: boolean }) {
  const shown = useCountUp(stat.value, start);
  const body = (
    <>
      <span className={`highlight highlight-draw font-serif text-[1.75rem] tabular-nums text-ink sm:text-3xl ${start ? "is-drawn" : ""}`}>{shown}</span>
      <span className="mt-1.5 block text-[13px] leading-snug text-ink-soft">{stat.label}</span>
      <KindTag kind={stat.kind} className="mt-2" />
    </>
  );
  const cls = "block h-full rounded-xl p-3 -m-3 transition-colors duration-200 hover:bg-paper-deep";
  // The number counts up from 0, so links are named with the final value.
  const name = `${stat.value} ${stat.label}`;
  if (!stat.href) return <div>{body}</div>;
  return stat.href.startsWith("/") ? (
    <Link to={stat.href} className={cls} aria-label={name}>
      {body}
    </Link>
  ) : (
    <a href={stat.href} className={cls} aria-label={name}>
      {body}
    </a>
  );
}

/**
 * Katherine's speech bubble beside the portrait: a moment of typing, then her hello.
 * It is a button: it opens Get to Know Me, so the photo and the introduction are one thing.
 */
function HelloBubble({ text }: { text: string }) {
  const [typed, setTyped] = useState(() => prefersReducedMotion());
  useEffect(() => {
    if (typed) return;
    const t = window.setTimeout(() => setTyped(true), 1500);
    return () => window.clearTimeout(t);
  }, [typed]);
  return (
    <button
      type="button"
      onClick={() => scrollToSection("intro")}
      aria-label={`${text} ${conversation.welcome}`}
      className="note-in group absolute -top-5 -left-4 z-10 max-w-[16.5rem] rounded-[20px] rounded-bl-md border border-rule bg-white px-4 py-2.5 text-left text-[14px] leading-snug text-ink shadow-[0_14px_30px_-20px_rgba(48,43,39,0.5)] transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-sage-deep sm:-top-7 sm:-left-14 md:-left-20 md:text-[15px]"
      style={{ animationDelay: "900ms" }}
    >
      {typed ? (
        <span className="fade block">
          {text}
          <span className="mt-1 block text-[12px] font-medium text-accent">
            {conversation.welcome} <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
          </span>
        </span>
      ) : (
        <span className="block py-1.5 leading-none" aria-hidden>
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </span>
      )}
    </button>
  );
}

/**
 * First screen: "Here is Katherine, and here is what she does."
 * Left: her name and title, the heading with a pen loop drawn once on its last word, then (staggered in)
 * the tagline, three focus areas, core skills, her degree, and two clear actions: work and résumé.
 * Right (first on phones): her portrait at 4:5 on a soft sage shape, fading and settling in once,
 * with her speech bubble: it types for a moment, says hello, and opens Get to Know Me.
 * Below: headline numbers that count up once, each tagged with what kind of number it is.
 */
export function Hero({ heroRef }: { heroRef: React.RefObject<HTMLElement | null> }) {
  const [statsRef, statsIn] = useInView<HTMLDListElement>(0.4);
  const greeting = profile.greeting || profile.name;
  const lines = greeting.match(/[^.!?]+[.!?]?/g)?.map((l) => l.trim()).filter(Boolean) ?? [greeting];
  const last = lines[lines.length - 1];
  const cut = last.lastIndexOf(" ");
  const notes = (profile.notes ?? []).filter(Boolean).slice(0, 2);
  const stats = (profile.highlights ?? []).filter((s) => s.value && s.label);
  const focus = (profile.focus ?? []).filter(Boolean);
  const skills = (profile.coreSkills ?? []).filter(Boolean);

  return (
    <section id="top" ref={heroRef} className="scroll-mt-6 overflow-x-clip">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 pt-8 pb-12 sm:px-8 sm:pt-14 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-10 lg:gap-16 lg:pt-16">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-2xl text-ink sm:text-[1.75rem]">{profile.name}</span>
            {profile.title && <span className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep">{profile.title}</span>}
          </p>
          <h1 className="mt-5 font-serif text-hero text-ink" aria-label={greeting}>
            {lines.map((line, i) => {
              const isLast = i === lines.length - 1;
              return (
                <span
                  key={i}
                  className="reveal-line"
                  // The last line's mask gets room for the pen loop; .reveal-line's own padding would win over utilities.
                  style={isLast ? { padding: "0.3em 0.3em 0.45em", margin: "-0.3em -0.3em -0.45em" } : undefined}
                  aria-hidden
                >
                  <span style={{ animationDelay: `${i * 140}ms` }}>
                    {isLast && cut > 0 ? (
                      <>
                        {line.slice(0, cut)}{" "}
                        <span className="relative inline-block italic">
                          {line.slice(cut + 1)}
                          <PenCircle />
                        </span>
                      </>
                    ) : (
                      line
                    )}
                  </span>
                </span>
              );
            })}
          </h1>
          {profile.tagline && (
            <p className="note-in mt-7 max-w-xl text-lg leading-relaxed text-ink sm:text-xl" style={{ animationDelay: "380ms" }}>
              {profile.tagline}
            </p>
          )}
          {focus.length > 0 && (
            <p className="note-in mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-serif text-[1.15rem] text-ink sm:text-xl" style={{ animationDelay: "480ms" }}>
              {focus.map((f, i) => (
                <span key={f} className="inline-flex items-center gap-3">
                  {i > 0 && <span aria-hidden className="size-1.5 rounded-full bg-sage-deep" />}
                  {f}
                </span>
              ))}
            </p>
          )}
          {skills.length > 0 && (
            <ul className="note-in mt-4 flex max-w-xl flex-wrap gap-1.5" style={{ animationDelay: "580ms" }} aria-label="Core skills">
              {skills.map((k) => (
                <li key={k} className="rounded-full border border-sage-line bg-white/70 px-3 py-1 text-[13px] text-ink-soft">
                  {k}
                </li>
              ))}
            </ul>
          )}
          {profile.intro && (
            <p className="note-in mt-4 text-[13px] tracking-wide text-ink-faint" style={{ animationDelay: "640ms" }}>
              {profile.intro}
            </p>
          )}

          <div className="note-in mt-7 flex flex-wrap items-center gap-3" style={{ animationDelay: "720ms" }}>
            <a
              href="#projects"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper transition-colors duration-200 hover:bg-accent-deep"
            >
              Explore my work <span className="inline-block transition-transform duration-200 group-hover:translate-y-0.5">↓</span>
            </a>
            {profile.links.resume && (
              <a
                href={profile.links.resume}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/70 px-6 text-[15px] font-medium text-ink transition-colors duration-200 hover:border-accent-deep hover:bg-white"
              >
                View résumé <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">↗</span>
              </a>
            )}
          </div>
          <p className="note-in mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm" style={{ animationDelay: "800ms" }}>
            <a href="#intro" className={`${link} inline-flex min-h-11 items-center font-medium`}>
              Learn more about me →
            </a>
            {profile.links.linkedin && (
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={`${link} inline-flex min-h-11 items-center`}>
                LinkedIn ↗
              </a>
            )}
          </p>
        </div>

        {/* On phones the portrait comes first, at a size that leaves the heading in view. */}
        <figure className="relative order-first mx-auto w-full max-w-[12.5rem] sm:max-w-[17rem] md:order-none md:max-w-[22rem] lg:max-w-[24rem]">
          <div aria-hidden className="blob absolute -inset-x-[9%] top-[12%] -bottom-[5%] bg-sage-soft" />
          <div className="portrait-in relative rounded-[1.75rem] shadow-[0_24px_48px_-28px_rgba(48,43,39,0.45)] ring-1 ring-rule">
            <Avatar shape="portrait" />
          </div>
          {profile.location && (
            <figcaption
              className="note-in absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-rule bg-white/95 px-3 py-1.5 text-xs font-medium text-ink sm:bottom-5 sm:left-5"
              style={{ animationDelay: "700ms" }}
            >
              <span aria-hidden className="size-2 rounded-full bg-sage-deep" />
              Based in {profile.location.split(",")[0]}
            </figcaption>
          )}
          {profile.hello && <HelloBubble text={profile.hello} />}
          {notes[0] && (
            <p
              className="note-in absolute -top-7 -left-6 flex rotate-[-5deg] items-start gap-1 font-hand text-hand whitespace-nowrap text-accent sm:-top-8 sm:-left-16 md:-left-20"
              style={{ animationDelay: "1000ms" }}
            >
              {notes[0]}
              <svg viewBox="0 0 40 40" aria-hidden className="mt-3 size-7 overflow-visible">
                <path className="pen" style={{ animationDelay: "1300ms" }} pathLength={1} d="M4 6 C 22 6, 32 14, 32 32 M24 26 L32 33 L37 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </p>
          )}
          {notes[1] && (
            <p className="note-in absolute -right-3 -bottom-8 rotate-[3deg] font-hand text-hand whitespace-nowrap text-accent" style={{ animationDelay: "1200ms" }}>
              {notes[1]}
            </p>
          )}
        </figure>
      </div>

      {stats.length > 0 && (
        <div className="border-y border-rule bg-white/60">
          <dl ref={statsRef} className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-6 gap-y-7 px-5 py-7 sm:px-8 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <Stat stat={s} start={statsIn} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
