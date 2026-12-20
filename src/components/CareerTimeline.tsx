import { useState } from "react";
import { Link } from "react-router";
import type { TimelineStop } from "../types";
import { useInView } from "../lib/motion";

function StopLink({ stop }: { stop: TimelineStop }) {
  if (!stop.href || !stop.cta) return null;
  const cls = "nav-link mt-4 inline-flex min-h-11 items-center text-sm font-medium text-accent hover:text-accent-deep sm:min-h-0";
  return stop.href.startsWith("/") ? (
    <Link to={stop.href} className={cls}>
      {stop.cta} →
    </Link>
  ) : (
    <a href={stop.href} className={cls}>
      {stop.cta} →
    </a>
  );
}

/**
 * "How I got here": the stops are all visible at once, so nothing hides behind a click.
 * When the section scrolls in, the line draws across and the stops arrive in turn.
 * Choosing a stop opens its detail below, with a link to the work it led to.
 * Keyboard: the stops are tabs; arrow keys move between them.
 */
export function CareerTimeline({ stops }: { stops: TimelineStop[] }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [active, setActive] = useState(stops.length - 1);
  const cur = stops[active];
  if (!cur) return null;

  function onKey(e: React.KeyboardEvent) {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + stops.length) % stops.length;
    setActive(next);
    document.getElementById(`tl-tab-${next}`)?.focus();
  }

  return (
    <div ref={ref} className={inView ? "tl-on" : ""}>
      <div className="relative">
        {/* Desktop: a horizontal line through the dots. Mobile: a vertical one. */}
        <div aria-hidden className="absolute top-[11px] right-[12%] left-[12%] hidden h-0.5 bg-rule md:block">
          <div className="tl-line h-full bg-sage-deep" />
        </div>
        <div aria-hidden className="absolute top-3 bottom-3 left-[11px] w-0.5 bg-rule md:hidden" />

        <div role="tablist" aria-label="How I got here" onKeyDown={onKey} className="relative grid gap-2 md:grid-cols-4 md:gap-4">
          {stops.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.title}
                id={`tl-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="tl-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                style={{ transitionDelay: inView ? `${200 + i * 160}ms` : undefined }}
                className="tl-stop group flex items-start gap-4 rounded-2xl p-1 text-left md:flex-col md:items-center md:gap-3 md:p-2 md:text-center"
              >
                <span
                  aria-hidden
                  className={`tl-dot relative z-10 mt-0.5 size-6 shrink-0 rounded-full border-2 border-sage-deep md:mt-0 ${on ? "bg-sage-deep" : "bg-paper"}`}
                />
                <span className="min-w-0">
                  <span className="block text-eyebrow uppercase tracking-[0.16em] text-sage-deep">{s.when}</span>
                  <span className={`mt-1 block font-serif text-xl leading-snug ${on ? "text-ink" : "text-ink-soft group-hover:text-ink"}`}>{s.title}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-ink-faint">{s.place}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="tl-panel"
        role="tabpanel"
        aria-labelledby={`tl-tab-${active}`}
        key={active}
        className="msg-in mx-auto mt-8 flex max-w-3xl flex-col gap-4 rounded-2xl border border-rule bg-white p-6 sm:flex-row sm:items-start sm:gap-8 sm:p-7"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[17px] leading-relaxed text-ink">{cur.detail}</p>
          <StopLink stop={cur} />
        </div>
        {cur.note && <p className="shrink-0 rotate-[-3deg] font-hand text-hand text-accent sm:max-w-[10rem] sm:pt-1">{cur.note}</p>}
      </div>
    </div>
  );
}
