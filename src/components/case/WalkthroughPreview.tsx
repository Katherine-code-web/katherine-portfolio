import { useState } from "react";
import type { Project } from "../../types";

/**
 * A product walkthrough: step through what the product does (from the project's own approach) beside the real
 * screenshot, then open the live product. Nothing here is simulated.
 */
export function WalkthroughPreview({ project }: { project: Project }) {
  const steps = project.approach.filter(Boolean);
  const [i, setI] = useState(0);
  const host = (() => {
    try {
      return project.demoUrl ? new URL(project.demoUrl).host : "";
    } catch {
      return "";
    }
  })();

  return (
    <div className="grid gap-6 rounded-[24px] border border-rule bg-white p-5 sm:p-7 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
      <div className="flex flex-col">
        <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">
          Step {i + 1} of {steps.length}
        </p>
        <p key={i} className="fade mt-3 min-h-[7.5rem] font-serif text-[1.3rem] leading-snug text-ink" aria-live="polite">
          {steps[i]}
        </p>
        <div className="mt-4 flex items-center gap-2" role="group" aria-label="Walkthrough steps">
          {steps.map((_, j) => (
            <button
              key={j}
              type="button"
              onClick={() => setI(j)}
              aria-label={`Step ${j + 1}`}
              aria-current={j === i ? "step" : undefined}
              className="flex size-9 items-center justify-center"
            >
              <span className={`block h-2 rounded-full transition-all duration-200 ${j === i ? "w-6 bg-sage-deep" : "w-2 bg-rule hover:bg-sage-line"}`} />
            </button>
          ))}
          <span className="ml-auto flex gap-2">
            <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="min-h-9 rounded-full border border-rule px-3 text-sm text-ink disabled:opacity-40" aria-label="Previous step">
              ←
            </button>
            <button type="button" disabled={i === steps.length - 1} onClick={() => setI(i + 1)} className="min-h-9 rounded-full border border-rule px-3 text-sm text-ink disabled:opacity-40" aria-label="Next step">
              →
            </button>
          </span>
        </div>
        {project.demoUrl && (
          <a href={project.demoUrl} target="_blank" rel="noreferrer" className="group mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 pt-6 text-sm font-medium text-accent hover:text-accent-deep">
            Try it yourself at {host} <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">↗</span>
          </a>
        )}
      </div>
      {project.cover && (
        <div className="overflow-hidden rounded-xl border border-rule bg-paper-deep">
          <div className="flex h-6 items-center gap-1.5 border-b border-rule px-2.5" aria-hidden>
            <span className="size-1.5 rounded-full bg-rule" />
            <span className="size-1.5 rounded-full bg-rule" />
            <span className="size-1.5 rounded-full bg-rule" />
            <span className="ml-2 truncate rounded-full bg-white px-2 text-[9px] leading-4 text-ink-faint">{host}</span>
          </div>
          <img src={project.cover} alt={`${project.title}: the live product`} loading="lazy" className="block w-full" />
        </div>
      )}
    </div>
  );
}
