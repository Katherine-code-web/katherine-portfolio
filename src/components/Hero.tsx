import { Link } from "react-router";
import type { HighlightStat } from "../types";
import { askInChat } from "../lib/chat";
import { conversation, profile } from "../lib/data";
import { scrollToSection, useCountUp, useInView } from "../lib/motion";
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
 * The hero's entry into the coffee chat: her face, the invitation, and two or three questions.
 * A question jumps to the chat with that question already asked; the main button just opens the chat.
 */
function ChatInvite() {
  const starters = conversation.starters
    .map((id) => conversation.questions.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => !!q)
    .slice(0, 3);

  function ask(id: string) {
    scrollToSection("chat");
    askInChat(id);
  }

  return (
    <div className="mt-8 max-w-xl rounded-[22px] border border-sage-line bg-white/80 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="relative w-10 shrink-0">
          <Avatar shape="circle" />
          <span aria-hidden className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-sage" />
        </span>
        <p className="min-w-0 flex-1 leading-snug">
          <span className="block font-serif text-lg text-ink">{conversation.welcome}</span>
          <span className="block text-[13px] text-ink-faint">{profile.prompt}</span>
        </p>
        <a
          href="#chat"
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-medium text-paper transition-colors duration-200 hover:bg-accent-deep"
        >
          Start <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
        </a>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Ask Katherine">
        {starters.map((q, i) => (
          <button
            key={q.id}
            type="button"
            onClick={() => ask(q.id)}
            style={{ animationDelay: `${900 + i * 90}ms` }}
            className="msg-in min-h-10 rounded-full border border-rule bg-paper px-3.5 text-left text-[13px] leading-snug text-ink transition-colors duration-200 hover:border-sage-deep hover:bg-sage-soft"
          >
            {q.question}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * First screen: "Here is Katherine, and here is what she does."
 * Left: her name and title, the heading with a pen loop drawn once on its last word, the tagline,
 * a one-line intro, the coffee-chat invitation, and direct links (work, résumé, LinkedIn).
 * Right (first on phones): her portrait at 4:5 on a soft sage shape, fading and settling in once.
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
          {profile.tagline && <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink sm:text-xl">{profile.tagline}</p>}
          {profile.intro && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft">{profile.intro}</p>}

          <ChatInvite />

          <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <a href="#projects" className={`${link} inline-flex min-h-11 items-center font-medium`}>
              See the work ↓
            </a>
            {profile.links.resume && (
              <a href={profile.links.resume} target="_blank" rel="noreferrer" className={`${link} inline-flex min-h-11 items-center`}>
                Résumé (PDF)
              </a>
            )}
            {profile.links.linkedin && (
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={`${link} inline-flex min-h-11 items-center`}>
                LinkedIn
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
