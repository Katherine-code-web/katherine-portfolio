import { Link } from "react-router";
import type { HighlightStat } from "../types";
import { useCountUp, useInView } from "../lib/motion";

function Stat({ stat, start, delay }: { stat: HighlightStat; start: boolean; delay: number }) {
  const shown = useCountUp(stat.value, start);
  const body = (
    <>
      <span
        className={`highlight highlight-draw font-mono text-2xl font-semibold tabular-nums text-ink sm:text-3xl ${start ? "is-drawn" : ""}`}
        style={{ transitionDelay: `${delay + 500}ms` }}
      >
        {shown}
      </span>
      <span className="mt-2 block text-xs leading-snug text-ink-soft">{stat.label}</span>
    </>
  );
  const cls = "group block border-b border-rule px-1 py-4 sm:border-b-0 sm:border-r sm:px-4 sm:last:border-r-0";
  if (!stat.href) return <div className={cls}>{body}</div>;
  if (stat.href.startsWith("/"))
    return (
      <Link to={stat.href} className={`${cls} hover:bg-paper-deep`}>
        {body}
      </Link>
    );
  return (
    <a href={stat.href} className={`${cls} hover:bg-paper-deep`}>
      {body}
    </a>
  );
}

/** Row of headline numbers that count up the first time they're seen. */
export function HeroStats({ stats }: { stats: HighlightStat[] }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const shown = stats.filter((s) => s.value && s.label);
  if (!shown.length) return null;
  return (
    <div ref={ref} className="mt-10 grid border-y-2 border-ink sm:grid-cols-4">
      {shown.map((s, i) => (
        <Stat key={s.label} stat={s} start={inView} delay={i * 120} />
      ))}
    </div>
  );
}
