import { useId, useState } from "react";
import { Link } from "react-router";
import type { Project } from "../types";
import { getRepoInfo } from "../lib/data";
import { Highlight } from "./Highlight";
import { Tag } from "./Tag";

const badge = "inline-flex items-center rounded-sm bg-ink px-1.5 py-px font-mono text-[10px] uppercase tracking-wider text-paper";

/**
 * One entry in the project ledger: number, period, title and summary, headline result, tags.
 * "All results" opens the row in place to show every metric and the demo link.
 */
export function ProjectRow({ project, index }: { project: Project; index: number }) {
  const repo = getRepoInfo(project);
  const metrics = project.metrics.filter((m) => m.value && m.label);
  const headline = metrics[0];
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const detail = `/projects/${project.slug}`;

  return (
    <li className={`rise border-b border-rule transition-colors ${open ? "bg-paper-deep/60" : ""}`}>
      <div className="grid gap-x-6 gap-y-3 py-6 sm:grid-cols-[3rem_1fr_13rem]">
        <div className="flex gap-3 font-mono text-xs text-ink-faint sm:block">
          <span>{String(index + 1).padStart(2, "0")}</span>
          {project.period && <span className="sm:mt-1 sm:block">{project.period}</span>}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            {project.dashboard && <span className={badge}>Interactive dashboard</span>}
            {project.demoUrl && <span className={badge}>Live demo</span>}
          </div>
          <h3 className="mt-1.5 font-serif text-xl leading-snug">
            <Link
              to={detail}
              className="text-ink hover:text-cobalt hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
            >
              {project.title}
            </Link>
          </h3>
          {project.summary && <p className="mt-1.5 max-w-2xl leading-relaxed text-ink-soft">{project.summary}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {project.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
            {repo?.language && <span className="ml-1 font-mono text-xs text-ink-faint">{repo.language}</span>}
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end sm:text-right">
          {headline && (
            <p>
              <Highlight className="font-mono text-lg font-semibold tabular-nums text-ink">{headline.value}</Highlight>
              <span className="mt-1 block text-xs leading-snug text-ink-faint">{headline.label}</span>
            </p>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 text-sm text-cobalt hover:text-cobalt-deep"
          >
            {open ? "Close" : metrics.length > 1 ? `All ${metrics.length} results` : "Quick look"}
            <span aria-hidden className={`inline-block transition-transform duration-300 ${open ? "rotate-45" : ""}`}>
              +
            </span>
          </button>
        </div>
      </div>

      <div id={panelId} className="expand" data-open={open} inert={!open}>
        <div>
          <div className="pb-6 sm:pl-[4.5rem]">
            {metrics.length > 0 && (
              <dl className="grid gap-px border-y border-rule sm:grid-cols-2 lg:grid-cols-4">
                {metrics.map((m, i) => (
                  <div key={m.label} className={`py-3 pr-4 ${open ? "rise" : ""}`} style={{ animationDelay: `${i * 70}ms` }}>
                    <dt className="sr-only">{m.label}</dt>
                    <dd>
                      <span className={`highlight highlight-draw font-mono text-xl font-semibold tabular-nums text-ink ${open ? "is-drawn" : ""}`}>
                        {m.value}
                      </span>
                      <span className="mt-1 block text-xs leading-snug text-ink-soft">{m.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link to={detail} className="font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
                {project.dashboard ? "Explore the dashboard →" : "Read the case study →"}
              </Link>
              {project.demoUrl && (
                <a href={project.demoUrl} target="_blank" rel="noreferrer" className="text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
                  Try the live demo ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
