import { Link } from "react-router";
import type { GlanceTile, HighlightStat } from "../types";
import { useCountUp, useInView } from "../lib/motion";

function Stat({ stat, start }: { stat: HighlightStat; start: boolean }) {
  const shown = useCountUp(stat.value, start);
  const body = (
    <>
      <span className="block font-serif text-4xl tabular-nums text-paper">{shown}</span>
      <span className="mt-1 block text-[13px] leading-snug text-oat">{stat.label}</span>
    </>
  );
  const cls = "-m-1 block p-1 hover:bg-white/5";
  if (!stat.href) return <div>{body}</div>;
  return stat.href.startsWith("/") ? (
    <Link to={stat.href} className={cls}>
      {body}
    </Link>
  ) : (
    <a href={stat.href} className={cls}>
      {body}
    </a>
  );
}

/**
 * Recruiter view of the essentials: headline numbers (count up on first view)
 * beside one tile per profile.glance entry, e.g. Education and Awards.
 */
export function GlanceGrid({ stats, tiles }: { stats: HighlightStat[]; tiles: GlanceTile[] }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const shown = stats.filter((s) => s.value && s.label);
  const shownTiles = tiles.filter((t) => t.title && t.items.some(Boolean));
  const tone = ["bg-oat", "bg-highlight"];

  return (
    <div ref={ref} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {shown.length > 0 && (
        <section aria-label="Results at a glance" className="grid grid-cols-2 gap-x-6 gap-y-5 bg-ink p-6 sm:p-7 md:col-span-2">
          {shown.map((s) => (
            <Stat key={s.label} stat={s} start={inView} />
          ))}
        </section>
      )}
      {shownTiles.map((t, i) => (
        <section key={t.title} className={`p-6 ${tone[i % tone.length]}`}>
          <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-ink-soft">{t.title}</h2>
          <ul className="mt-3 space-y-2.5">
            {t.items.filter(Boolean).map((x, j) => (
              <li key={x} className={j === 0 ? "font-serif text-xl leading-snug text-ink" : "text-sm leading-snug text-ink"}>
                {x}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
