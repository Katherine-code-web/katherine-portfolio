import { useSearchParams } from "react-router";
import type { Project } from "../types";
import { ProjectRow } from "./ProjectRow";

interface Props {
  projects: Project[];
  tags: string[];
}

/** Project ledger with a single-select tag filter. Selected tag lives in ?tag= so it's shareable. */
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

  const filter = (label: string, isActive: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`text-sm ${
        isActive ? "font-medium text-ink underline decoration-2 underline-offset-4" : "text-cobalt hover:underline hover:underline-offset-4"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b-2 border-ink pb-3" role="group" aria-label="Filter projects by tag">
        <span className="font-mono text-xs uppercase tracking-wider text-ink-faint">Filter</span>
        {filter("All", !selected, () => select(null))}
        {tags.map((t) => filter(t, selected === t, () => select(selected === t ? null : t)))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} of {projects.length} projects
      </p>

      {visible.length > 0 ? (
        <ol key={selected ?? "all"}>
          {visible.map((p) => (
            <ProjectRow key={p.slug} project={p} index={projects.indexOf(p)} />
          ))}
        </ol>
      ) : (
        <p className="py-6 text-ink-faint">No projects with this tag.</p>
      )}
    </div>
  );
}
