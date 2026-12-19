import { useSearchParams } from "react-router";
import type { Project } from "../types";
import { ProjectCard } from "./ProjectCard";

interface Props {
  projects: Project[];
  tags: string[];
}

/** Grid with single-select tag filter. Selected tag lives in ?tag= so it's shareable. */
export function ProjectGrid({ projects, tags }: Props) {
  const [params, setParams] = useSearchParams();
  const active = params.get("tag");
  const selected = active && tags.includes(active) ? active : null;
  const visible = selected ? projects.filter((p) => p.tags.includes(selected)) : projects;

  function select(tag: string | null) {
    const next = new URLSearchParams(params);
    if (tag) next.set("tag", tag);
    else next.delete("tag");
    setParams(next, { replace: true, preventScrollReset: true });
  }

  const chip = (label: string, isActive: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        isActive
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter projects by tag">
        {chip("All", !selected, () => select(null))}
        {tags.map((t) => chip(t, selected === t, () => select(selected === t ? null : t)))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} of {projects.length} projects
      </p>

      {visible.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      ) : (
        <p className="text-slate-500">No projects with this tag.</p>
      )}
    </div>
  );
}
