import { useState } from "react";
import { Link } from "react-router";
import type { Ga4FunnelData } from "../types";
import { useInView } from "../lib/motion";
import { fmtInt, fmtPct } from "./dashboards/charts";

const files = import.meta.glob<{ default: Ga4FunnelData }>("../data/dashboards/ga4-funnel.json", { eager: true });
const data = Object.values(files)[0]?.default;

/**
 * Homepage sample of the GA4 dashboard: funnel bars grow in when seen,
 * hovering or focusing a step shows how many sessions it keeps.
 */
export function FunnelTeaser({ slug }: { slug: string }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [hover, setHover] = useState<number | null>(null);
  if (!data) return null;
  const { funnel, totals } = data;
  const worst = funnel.slice(1).reduce((w, s) => (s.ofPrevious < w.ofPrevious ? s : w), funnel[1]);
  const worstIdx = funnel.indexOf(worst);
  const focus = hover ?? worstIdx;
  const f = funnel[focus];

  return (
    <div ref={ref} className="grid gap-8 md:grid-cols-[1fr_15rem]">
      <ol className="space-y-1.5" aria-label="Purchase funnel, sessions per step">
        {funnel.map((s, i) => (
          <li
            key={s.step}
            tabIndex={0}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            aria-label={`${s.step}: ${fmtInt(s.sessions)} sessions, ${fmtPct(s.ofStart, 1)} of all`}
            className="group grid cursor-default items-center outline-none sm:grid-cols-[8.5rem_1fr]"
          >
            <span className={`text-sm ${i === focus ? "font-medium text-ink" : "text-ink-soft"}`}>{s.step}</span>
            <span className="flex items-center gap-2">
              <span
                className={`h-6 rounded-r-[4px] transition-[width,background-color] duration-700 ease-out ${
                  i === focus ? "bg-accent" : "bg-accent/35"
                }`}
                style={{
                  width: inView ? `calc((100% - 4.5rem) * ${Math.max(s.ofStart, 0.004)})` : 0,
                  transitionDelay: inView && hover === null ? `${i * 110}ms` : "0ms",
                }}
              />
              <span className="text-xs tabular-nums text-ink">{fmtInt(s.sessions)}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="border-l-2 border-ink pl-4" aria-live="polite">
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">{hover === null ? "Biggest leak" : "Step"}</p>
        <p className="mt-1 font-serif text-lg leading-snug text-ink">{f.step}</p>
        {focus > 0 ? (
          <>
            <p className="mt-3">
              <span className="highlight font-mono text-2xl font-semibold tabular-nums text-ink">{fmtPct(f.ofPrevious, 1)}</span>
            </p>
            <p className="mt-1 text-xs leading-snug text-ink-soft">
              of sessions at “{funnel[focus - 1].step}” make it here
            </p>
          </>
        ) : (
          <p className="mt-3 text-xs leading-snug text-ink-soft">
            {fmtInt(totals.sessions)} sessions over {totals.days} days. Hover a step to see how many it keeps.
          </p>
        )}
        <Link to={`/projects/${slug}`} className="mt-4 inline-block text-sm font-medium text-accent underline underline-offset-4 hover:text-accent-deep">
          Open the full dashboard →
        </Link>
      </div>
    </div>
  );
}
