import { useState } from "react";
import type { Ga4FunnelData } from "../../types";
import { Dashboard } from "../dashboards";
import { BarList, fmtInt, fmtPct } from "../dashboards/charts";
import { Segmented } from "./Segmented";

const files = import.meta.glob<{ default: Ga4FunnelData }>("../../data/dashboards/ga4-funnel.json", { eager: true });
const data = Object.values(files)[0]?.default;

type View = "funnel" | "channel" | "device";

/**
 * Ten-second version of the GA4 dashboard: the funnel, then conversion by channel or by device,
 * each with the one thing it shows. The full dashboard opens below on request.
 */
export function Ga4Preview() {
  const [view, setView] = useState<View>("funnel");
  const [full, setFull] = useState(false);
  if (!data) return null;
  const avg = data.totals.conversionRate;
  const segs = (view === "channel" ? data.byMedium.filter((m) => m.label !== "Unattributed") : data.byDevice)
    .slice()
    .sort((a, b) => b.conversionRate - a.conversionRate);
  const worst = data.funnel.slice(1).reduce((w, s) => (s.ofPrevious < w.ofPrevious ? s : w), data.funnel[1]);

  const prev = data.funnel[data.funnel.indexOf(worst) - 1];
  // Named channels only ("Other" and "Unattributed" are not channels a marketer can act on).
  const named = data.byMedium.filter((m) => m.label !== "Unattributed" && m.label !== "Other").sort((a, b) => b.conversionRate - a.conversionRate);
  const takeaway: Record<View, string> = {
    funnel: `The biggest leak is “${worst.step}”: only ${fmtPct(worst.ofPrevious)} of sessions at “${prev.step}” get there.`,
    channel: `${named[0].label} converts best at ${fmtPct(named[0].conversionRate, 2)}, ahead of ${named
      .slice(1)
      .map((m) => `${m.label.toLowerCase()} (${fmtPct(m.conversionRate, 2)})`)
      .join(", ")}.`,
    device: "Mobile, desktop and tablet convert at almost the same rate, so device does not explain the drop-off.",
  };

  return (
    <div className="rounded-[24px] border border-rule bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="What to show"
          value={view}
          onChange={setView}
          options={[
            { value: "funnel", label: "Purchase funnel" },
            { value: "channel", label: "By channel" },
            { value: "device", label: "By device" },
          ]}
        />
        <p className="text-xs text-ink-faint">
          {fmtInt(data.totals.sessions)} sessions · {data.totals.days} days · GA4 public sample
        </p>
      </div>

      <p key={view} className="fade mt-5 max-w-2xl font-serif text-xl leading-snug text-ink" aria-live="polite">
        {takeaway[view]}
      </p>

      <div key={`c-${view}`} className="fade mt-5">
        {view === "funnel" ? (
          <ol className="space-y-1.5" aria-label="Purchase funnel: sessions per step and share kept from the step before">
            {data.funnel.map((s, i) => {
              const isWorst = s === worst;
              return (
                <li key={s.step} className="grid items-center gap-x-3 sm:grid-cols-[8.5rem_1fr_5.5rem]">
                  <span className={`text-sm ${isWorst ? "font-medium text-ink" : "text-ink-soft"}`}>{s.step}</span>
                  <span className="flex items-center gap-2">
                    <span className={`h-5 rounded-r-[4px] ${isWorst ? "bg-accent" : "bg-accent/35"}`} style={{ width: `calc((100% - 3.5rem) * ${Math.max(s.ofStart, 0.004)})` }} />
                    <span className="text-xs tabular-nums text-ink">{fmtInt(s.sessions)}</span>
                  </span>
                  <span className={`text-right text-xs tabular-nums ${isWorst ? "font-medium text-accent-deep" : "text-ink-faint"}`}>
                    {i === 0 ? "" : `${fmtPct(s.ofPrevious)} kept`}
                  </span>
                </li>
              );
            })}
          </ol>
        ) : (
          <BarList
            ariaLabel={`Conversion rate by ${view}`}
            reference={{ value: avg, label: `All sessions ${fmtPct(avg, 2)}` }}
            rows={segs.map((m) => ({
              key: m.label,
              label: m.label,
              value: m.conversionRate,
              display: fmtPct(m.conversionRate, 2),
              tip: [
                { value: fmtPct(m.conversionRate, 2), label: "convert" },
                { value: fmtInt(m.sessions), label: "sessions" },
              ],
            }))}
          />
        )}
      </div>
      {view === "channel" && <p className="mt-3 text-xs text-ink-faint">Channels are first-touch. Unattributed sessions are left out.</p>}

      <div className="mt-6 border-t border-rule pt-4">
        <button type="button" onClick={() => setFull((x) => !x)} aria-expanded={full} className="nav-link text-sm font-medium text-accent hover:text-accent-deep">
          {full ? "Hide the full dashboard" : "Open the full dashboard (weekly trend, categories, tables) ↓"}
        </button>
        {full && <Dashboard id="ga4-funnel" />}
      </div>
    </div>
  );
}
