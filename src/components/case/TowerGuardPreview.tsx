import { useState } from "react";
import type { Project } from "../../types";
import { KeyMetric } from "./KeyMetric";

/** Where to put each note on the real chart (the bottom of the project's own screenshot), in % of the crop. */
const pins = [
  { x: 36, y: 70, text: "Projection starts: history to the left, the model to the right." },
  { x: 78, y: 72, text: "FAA target" },
  { x: 70, y: 61, text: "NATCA target" },
  { x: 66, y: 94, text: "Do nothing falls below the chart by FY2036." },
];

/**
 * Scenario explorer, built only from what was published: pick a scenario to see its figures
 * (scenarios with no figures on this page point to the live simulator), next to the model's own chart, annotated.
 */
export function TowerGuardPreview({ project }: { project: Project }) {
  const scenarios = project.scenarios ?? [];
  const [pick, setPick] = useState(Math.max(0, scenarios.findIndex((s) => s.figures.length > 0)));
  const s = scenarios[pick];
  const targets = project.targets ?? [];

  return (
    <div className="rounded-[24px] border border-rule bg-white p-5 sm:p-7">
      <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:gap-8">
        <div role="radiogroup" aria-label="Policy scenario" className="flex flex-col gap-1.5">
          <p className="mb-1 text-eyebrow uppercase tracking-[0.16em] text-ink-faint">Pick a scenario</p>
          {scenarios.map((x, i) => {
            const on = i === pick;
            return (
              <button
                key={x.name}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPick(i)}
                className={`flex min-h-11 items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-[14px] transition-colors duration-200 ${
                  on ? "border-sage-line bg-sage-soft text-ink" : "border-transparent text-ink-soft hover:border-rule hover:text-ink"
                }`}
              >
                <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: x.color }} />
                <span className="min-w-0 flex-1">{x.name}</span>
                {x.figures.length > 0 && <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-sage-deep">figures</span>}
              </button>
            );
          })}
        </div>

        <div className="min-w-0">
          {s && (
            <div key={s.name} className="fade min-h-[8.5rem]" aria-live="polite">
              <p className="flex items-center gap-2.5 font-serif text-2xl text-ink">
                <span aria-hidden className="size-3 rounded-full" style={{ background: s.color }} />
                {s.name}
              </p>
              {s.detail && <p className="mt-1 text-sm text-ink-soft">{s.detail}</p>}
              {s.figures.length > 0 ? (
                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  {s.figures.map((f) => (
                    <KeyMetric key={f.label} metric={f} />
                  ))}
                </div>
              ) : (
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
                  This scenario’s numbers aren’t published on this page. It is drawn in the chart below and in the live simulator.{" "}
                  {project.demoUrl && (
                    <a href={project.demoUrl} target="_blank" rel="noreferrer" className="nav-link font-medium text-accent hover:text-accent-deep">
                      Open the simulator ↗
                    </a>
                  )}
                </p>
              )}
            </div>
          )}

          {project.cover && (
            <figure className="mt-6">
              <div className="relative overflow-hidden rounded-xl border border-rule bg-paper" style={{ aspectRatio: "1200 / 360" }}>
                <div
                  role="img"
                  aria-label="The model's chart of certified controllers, FY2025 to FY2036, for all five scenarios"
                  className="absolute inset-0 bg-no-repeat"
                  style={{ backgroundImage: `url(${project.cover})`, backgroundSize: "100% auto", backgroundPosition: "0 100%" }}
                />
                {pins.map((p, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-ink text-[11px] font-semibold text-paper shadow"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    {i + 1}
                  </span>
                ))}
              </div>
              <figcaption className="mt-3">
                <ol className="grid gap-x-6 gap-y-1.5 text-[13px] leading-snug text-ink-soft sm:grid-cols-2">
                  {pins.map((p, i) => {
                    const t = targets.find((x) => p.text.startsWith(x.label));
                    return (
                      <li key={i} className="flex gap-2">
                        <span className="font-semibold text-ink tabular-nums">{i + 1}</span>
                        <span>{t ? `${t.label}: ${t.y.toLocaleString("en-US")} certified controllers` : p.text}</span>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-2 text-xs text-ink-faint">The model’s own chart (screenshot). The shaded band is the P10–P90 range for the current plan.</p>
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </div>
  );
}
