import { Link } from "react-router";
import type { Project } from "../types";
import { getRepoInfo } from "../lib/data";
import { Tag } from "./Tag";

export function ProjectCard({ project }: { project: Project }) {
  const repo = getRepoInfo(project);
  const headline = project.metrics[0];

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
    >
      {project.cover && (
        <img
          src={project.cover}
          alt=""
          loading="lazy"
          className="mb-4 aspect-[16/9] w-full rounded-lg border border-slate-100 object-cover object-top"
        />
      )}

      <h3 className="font-semibold text-slate-900 group-hover:text-accent-700">{project.title}</h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{project.summary}</p>

      {headline && (
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-lg font-semibold tabular-nums text-accent-700">{headline.value}</span>
          <span className="text-xs text-slate-500">{headline.label}</span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>{project.period}</span>
        {repo && (
          <span className="flex items-center gap-3 tabular-nums">
            {repo.language && <span>{repo.language}</span>}
            {repo.stars > 0 && <span aria-label={`${repo.stars} stars`}>★ {repo.stars}</span>}
          </span>
        )}
      </div>
    </Link>
  );
}
