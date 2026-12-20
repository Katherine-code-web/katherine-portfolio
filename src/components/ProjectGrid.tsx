import { useSearchParams } from "react-router";
import type { Project } from "../types";
import { withViewTransition } from "../lib/motion";
import { type CardSize, ProjectCard } from "./ProjectCard";

interface Props {
  projects: Project[];
  categories: string[];
  /** Every tag, so old ?tag= links still filter. */
  tags: string[];
  /** Slug the coffee chat recommended: shown first and marked. */
  recommended?: string | null;
}

/** Asymmetric 12-column layout for however many cards are showing. */
function sizes(n: number): CardSize[] {
  if (n === 1) return ["full"];
  if (n === 2) return ["large", "medium"];
  if (n === 3) return ["full", "half", "half"];
  if (n === 4) return ["large", "medium", "half", "half"];
  return ["large", "medium", ...Array<CardSize>(n - 2).fill("small")];
}

/**
 * Project workspace: category filter and the card grid.
 * The filter lives in ?category= so it's shareable; ?tag= from older links still works.
 * The coffee chat sets the filter too, and its recommended project leads the grid.
 */
export function ProjectGrid({ projects, categories, tags, recommended }: Props) {
  const [params, setParams] = useSearchParams();
  const cat = params.get("category");
  const tag = params.get("tag");
  const selected = cat && categories.includes(cat) ? cat : null;
  const selectedTag = !selected && tag && tags.includes(tag) ? tag : null;
  const filteredList = selected
    ? projects.filter((p) => p.categories.includes(selected))
    : selectedTag
      ? projects.filter((p) => p.tags.includes(selectedTag))
      : projects;
  const rec = recommended && filteredList.some((p) => p.slug === recommended) ? recommended : null;
  const visible = rec ? [...filteredList.filter((p) => p.slug === rec), ...filteredList.filter((p) => p.slug !== rec)] : filteredList;
  const filtered = !!(selected || selectedTag);
  const count = (c: string) => projects.filter((p) => p.categories.includes(c)).length;
  const layout = sizes(visible.length);

  function select(category: string | null) {
    const next = new URLSearchParams(params);
    next.delete("tag");
    if (category) next.set("category", category);
    else next.delete("category");
    withViewTransition(() => setParams(next, { replace: true, preventScrollReset: true }));
  }

  const chip = (label: string, n: number, isActive: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`min-h-11 rounded-full border px-4 text-sm transition-colors duration-200 ${isActive ? "border-sage-deep bg-sage-soft text-ink" : "border-rule bg-white text-ink hover:border-brown"}`}
    >
      {label}
      <span className={`ml-1.5 text-xs ${isActive ? "text-sage-deep" : "text-ink-faint"}`}>{n}</span>
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by area">
        {chip("All", projects.length, !filtered, () => select(null))}
        {categories.map((c) => chip(c, count(c), selected === c, () => select(selected === c ? null : c)))}
        {selectedTag && (
          <button type="button" onClick={() => select(null)} className="min-h-11 rounded-full border border-sage-deep bg-sage-soft px-4 text-sm text-ink">
            Tag: {selectedTag} ×
          </button>
        )}
      </div>

      <p className="mt-4 text-sm text-ink-faint" aria-live="polite">
        Showing {visible.length} of {projects.length}
        {filtered && (
          <>
            {" · "}
            <button type="button" onClick={() => select(null)} className="nav-link text-accent hover:text-accent-deep">
              View all projects
            </button>
          </>
        )}
      </p>

      {visible.length > 0 ? (
        <ol key={`${selected ?? selectedTag ?? "all"}:${rec ?? ""}`} className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {visible.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} size={layout[i] ?? "small"} wide={i === 0 && visible.length % 2 === 1} recommended={p.slug === rec} />
          ))}
        </ol>
      ) : (
        <p className="py-6 text-ink-faint">No projects here yet.</p>
      )}
    </div>
  );
}
