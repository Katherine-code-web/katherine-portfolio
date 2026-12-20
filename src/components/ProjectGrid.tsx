import { useSearchParams } from "react-router";
import type { Project } from "../types";
import { ProjectRow } from "./ProjectRow";

interface Props {
  projects: Project[];
  categories: string[];
}

/** Project ledger with a single-select category filter. Selected category lives in ?category= so it's shareable. */
export function ProjectGrid({ projects, categories }: Props) {
  const [params, setParams] = useSearchParams();
  const active = params.get("category");
  const selected = active && categories.includes(active) ? active : null;
  const visible = selected ? projects.filter((p) => p.categories.includes(selected)) : projects;
  const count = (c: string) => projects.filter((p) => p.categories.includes(c)).length;

  function select(category: string | null) {
    const next = new URLSearchParams(params);
    next.delete("tag");
    if (category) next.set("category", category);
    else next.delete("category");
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
      <span className="ml-1 font-mono text-xs text-ink-faint">{label === "All" ? projects.length : count(label)}</span>
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b-2 border-ink pb-3" role="group" aria-label="Filter projects by category">
        <span className="font-mono text-xs uppercase tracking-wider text-ink-faint">Filter</span>
        {filter("All", !selected, () => select(null))}
        {categories.map((c) => filter(c, selected === c, () => select(selected === c ? null : c)))}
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
        <p className="py-6 text-ink-faint">No projects in this category.</p>
      )}
    </div>
  );
}
