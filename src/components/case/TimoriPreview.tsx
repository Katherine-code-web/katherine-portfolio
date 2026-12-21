import { useState } from "react";
import type { Project } from "../../types";
import { KeyMetric } from "./KeyMetric";
import { Segmented } from "./Segmented";

/** Splits written in the tier terms, e.g. "90%", "50/50", "70/30 … then 50/50", drawn as bars. */
function splits(terms: string): { label: string; a: number }[] {
  const pairs = [...terms.matchAll(/(\d{2})\/(\d{2})/g)].map((m) => Number(m[1]));
  if (pairs.length) {
    return pairs.map((a, i) => ({ label: pairs.length > 1 ? (i === 0 ? "Before payback" : "After payback") : "Revenue split", a }));
  }
  const keep = terms.match(/keeps (\d{2})%/);
  return keep ? [{ label: "Venue keeps", a: Number(keep[1]) }] : [];
}

/**
 * The three partnership deals side by side: pick one to see its upfront cost and revenue terms,
 * with the market estimates that motivated them. Terms are as published; nothing is computed or projected.
 */
export function TimoriPreview({ project }: { project: Project }) {
  const tiers = project.tiers ?? [];
  const [pick, setPick] = useState(tiers[0]?.name ?? "");
  const t = tiers.find((x) => x.name === pick);
  const market = project.metrics.filter((m) => m.kind === "estimate");

  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="rounded-[24px] border border-rule bg-white p-5 sm:p-7">
        <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">Compare the partnership deals</p>
        <div className="mt-3">
          <Segmented label="Partnership tier" value={pick} onChange={setPick} options={tiers.map((x) => ({ value: x.name, label: x.name }))} />
        </div>
        {t && (
          <div key={t.name} className="fade mt-5" aria-live="polite">
            <p className="font-serif text-3xl text-ink">{t.name}</p>
            <dl className="mt-3 grid gap-3 text-[15px] sm:grid-cols-2">
              {t.upfront && (
                <div>
                  <dt className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">Upfront</dt>
                  <dd className="mt-1 text-ink">{t.upfront}</dd>
                </div>
              )}
              <div>
                <dt className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">Revenue</dt>
                <dd className="mt-1 text-ink">{t.terms}</dd>
              </div>
            </dl>
            <div className="mt-5 space-y-3">
              {splits(t.terms).map((x) => (
                <div key={x.label}>
                  <p className="mb-1 flex justify-between text-xs text-ink-soft">
                    <span>{x.label}</span>
                    <span className="tabular-nums">
                      {x.a} / {100 - x.a}
                    </span>
                  </p>
                  <div className="flex h-3 overflow-hidden rounded-full bg-oat" aria-hidden>
                    <span className="rounded-full bg-sage-deep transition-[width] duration-500 ease-out" style={{ width: `${x.a}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {market.length > 0 && (
        <div className="rounded-[24px] border border-rule bg-oat/60 p-5 sm:p-7">
          <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-soft">Why now: the market research</p>
          <div className="mt-4 space-y-6">
            {market.map((m) => (
              <KeyMetric key={m.label} metric={m} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
