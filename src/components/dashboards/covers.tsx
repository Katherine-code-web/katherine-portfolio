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

const covers: Partial<Record<DashboardId, () => React.JSX.Element | null>> = { "ga4-funnel": Ga4FunnelCover };

/** Card cover for a project that has a built-in dashboard but no cover image. */
export function DashboardCover({ id }: { id: DashboardId }) {
  const C = covers[id];
  return C ? <C /> : null;
}
