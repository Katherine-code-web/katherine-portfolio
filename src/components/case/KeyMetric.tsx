import type { Metric } from "../../types";
import { Highlight } from "../Highlight";
import { KindTag } from "../KindTag";

/** One number, what it measures, and what kind of number it is (result, finding, projection, estimate…). */
export function KeyMetric({ metric, size = "md" }: { metric: Metric; size?: "md" | "lg" }) {
  return (
    <div className="flex flex-col">
      <span>
        <Highlight className={`font-serif tabular-nums text-ink ${size === "lg" ? "text-[2.5rem] leading-none sm:text-5xl" : "text-[1.75rem] leading-tight"}`}>
          {metric.value}
        </Highlight>
      </span>
      <span className="mt-2 text-[13px] leading-snug text-ink-soft">{metric.label}</span>
      <KindTag kind={metric.kind} className="mt-2 w-fit" />
    </div>
  );
}

/** A row of key metrics separated by hairlines. */
export function KeyMetricStrip({ metrics }: { metrics: Metric[] }) {
  if (metrics.length === 0) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-y border-rule py-7 md:grid-cols-4">
      {metrics.map((m) => (
        <div key={m.label}>
          <dt className="sr-only">{m.label}</dt>
          <dd>
            <KeyMetric metric={m} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
