import type { DashboardId, Ga4FunnelData } from "../../types";

const files = import.meta.glob<{ default: Ga4FunnelData }>("../../data/dashboards/ga4-funnel.json", { eager: true });
const ga4 = Object.values(files)[0]?.default;

/** Funnel steps as columns, drawn from the dashboard's own data. The biggest step-to-step drop is in brown. */
function Ga4FunnelCover() {
  if (!ga4) return null;
  const steps = ga4.funnel;
  const worst = steps.slice(1).reduce((w, s) => (s.ofPrevious < w.ofPrevious ? s : w), steps[1]);
  return (
    <div className="flex h-full items-end gap-[3%] px-[7%] pt-[8%]" aria-hidden>
      {steps.map((s) => (
        <div key={s.step} className="flex h-full flex-1 flex-col justify-end">
          <div
            className={`w-full transition-[height] duration-700 ${s === worst ? "bg-brown" : "bg-sage-deep"}`}
            style={{ height: `${Math.max(s.ofStart * 100, 3)}%` }}
          />
        </div>
      ))}
    </div>
  );
}

const fmtInt = (n: number) => n.toLocaleString("en-US");
const fmtK = (n: number) => `$${Math.round(n / 1000)}K`;

/** The GA4 dashboard in miniature: its three headline KPIs over the funnel, all from the dashboard's data file. */
function Ga4DashboardMock() {
  if (!ga4) return null;
  const kpis = [
    { label: "Sessions", value: fmtInt(ga4.totals.sessions) },
    { label: "Conversion", value: `${(ga4.totals.conversionRate * 100).toFixed(2)}%` },
    { label: "Revenue", value: fmtK(ga4.totals.revenue) },
  ];
  return (
    <div className="flex h-full flex-col gap-[5%] p-[5%]" aria-hidden>
      <div className="grid grid-cols-3 gap-2">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-md border border-rule bg-paper px-2 py-1.5">
            <p className="text-[9px] uppercase tracking-[0.1em] text-ink-faint">{k.label}</p>
            <p className="font-serif text-[clamp(0.85rem,0.6rem+0.6vw,1.15rem)] leading-tight tabular-nums text-ink">{k.value}</p>
          </div>
        ))}
      </div>
      <div className="min-h-0 flex-1">
        <Ga4FunnelCover />
      </div>
    </div>
  );
}

const mocks: Partial<Record<DashboardId, () => React.JSX.Element | null>> = { "ga4-funnel": Ga4DashboardMock };

/** The dashboard in miniature, for a browser-frame cover. */
export function DashboardMock({ id }: { id: DashboardId }) {
  const C = mocks[id];
  return C ? <C /> : null;
}

const covers: Partial<Record<DashboardId, () => React.JSX.Element | null>> = { "ga4-funnel": Ga4FunnelCover };

/** Card cover for a project that has a built-in dashboard but no cover image. */
export function DashboardCover({ id }: { id: DashboardId }) {
  const C = covers[id];
  return C ? <C /> : null;
}
