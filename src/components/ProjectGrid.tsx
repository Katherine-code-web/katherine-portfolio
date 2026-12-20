import { useSearchParams } from "react-router";
import type { Project } from "../types";
import { conversation } from "../lib/data";
import { Avatar } from "./Avatar";
import { scrollToSection } from "./IntroConversation";
import { ProjectCard } from "./ProjectCard";

interface Props {
  projects: Project[];
  categories: string[];
  /** Every tag, so old ?tag= links still filter. */
  tags: string[];
}

/**
 * Project workspace: category filter, Katherine's note on the current filter, and the card grid.
 * The filter lives in ?category= so it's shareable; ?tag= from older links still works.
 * The first card is shown large and, when filtered, marked as the best match.
 */
export function ProjectGrid({ projects, categories, tags }: Props) {
  const [params, setParams] = useSearchParams();
  const cat = params.get("category");
  const tag = params.get("tag");
  const selected = cat && categories.includes(cat) ? cat : null;
  const selectedTag = !selected && tag && tags.includes(tag) ? tag : null;
  const visible = selected
    ? projects.filter((p) => p.categories.includes(selected))
    : selectedTag
      ? projects.filter((p) => p.tags.includes(selectedTag))
      : projects;
  const filtered = !!(selected || selectedTag);
  const count = (c: string) => projects.filter((p) => p.categories.includes(c)).length;
  const note = selected ? conversation.choices.find((c) => c.category === selected)?.reply : undefined;

  function select(category: string | null) {
    const next = new URLSearchParams(params);
    next.delete("tag");
    if (category) next.set("category", category);
    else next.delete("category");
    setParams(next, { replace: true, preventScrollReset: true });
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

      {filtered && (
        <div key={selected ?? selectedTag} className="msg-in mt-6 flex items-start gap-3">
          <span className="w-10 shrink-0">
            <Avatar shape="circle" />
          </span>
          <div className="min-w-0 max-w-2xl rounded-[20px] rounded-tl-md border border-rule bg-white px-5 py-4">
            {note && <p className="leading-relaxed text-ink">{note}</p>}
            <p className={`flex flex-wrap gap-x-5 gap-y-1 text-sm ${note ? "mt-2" : ""}`}>
              <button type="button" onClick={() => scrollToSection("top")} className="nav-link min-h-11 text-accent hover:text-accent-deep sm:min-h-0">
                ← Back to the conversation
              </button>
              <button type="button" onClick={() => select(null)} className="nav-link min-h-11 text-accent hover:text-accent-deep sm:min-h-0">
                View all projects
              </button>
            </p>
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} of {projects.length} projects
      </p>

      {visible.length > 0 ? (
        <ol key={selected ?? selectedTag ?? "all"} className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} featured={i === 0} best={filtered && i === 0} />
          ))}
        </ol>
      ) : (
        <p className="py-6 text-ink-faint">No projects here yet.</p>
      )}
    </div>
  );
}
