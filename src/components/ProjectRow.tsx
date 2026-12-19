import { Link } from "react-router";
import type { Project } from "../types";
import { getRepoInfo } from "../lib/data";
import { Tag } from "./Tag";

/** One entry in the project ledger: number, period, title and summary, headline result, tags. */
export function ProjectRow({ project, index }: { project: Project; index: number }) {
  const repo = getRepoInfo(project);
  const headline = project.metrics.find((m) => m.value && m.label);

  return (
    <li className="border-b border-rule">
      <Link
        to={`/projects/${project.slug}`}
        className="group grid gap-x-6 gap-y-3 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt sm:grid-cols-[3rem_1fr_13rem]"
      >
        <div className="flex gap-3 font-mono text-xs text-ink-faint sm:block">
          <span>{String(index + 1).padStart(2, "0")}</span>
          {project.period && <span className="sm:mt-1 sm:block">{project.period}</span>}
        </div>

        <div>
          <h3 className="font-serif text-xl leading-snug text-ink group-hover:text-cobalt group-hover:underline group-hover:underline-offset-4">
            {project.title}
          </h3>
          {project.summary && <p className="mt-1.5 max-w-2xl leading-relaxed text-ink-soft">{project.summary}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {project.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
            {repo?.language && <span className="ml-1 font-mono text-xs text-ink-faint">{repo.language}</span>}
          </div>
        </div>

        {headline && (
          <p className="sm:text-right">
            <span className="highlight font-mono text-lg font-semibold tabular-nums text-ink">{headline.value}</span>
            <span className="mt-1 block text-xs leading-snug text-ink-faint">{headline.label}</span>
          </p>
        )}
      </Link>
    </li>
  );
}
