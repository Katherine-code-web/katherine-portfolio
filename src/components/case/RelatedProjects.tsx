import { Link } from "react-router";
import type { Project } from "../../types";
import { projects } from "../../lib/data";
import { chatInProgress, homeHref } from "../../lib/nav";
import { ProjectCover } from "../ProjectCover";

/** Up to three projects that share a category with this one, then the rest in order. */
function related(project: Project) {
  const others = projects.filter((p) => p.slug !== project.slug);
  const shared = (p: Project) => p.categories.filter((c) => project.categories.includes(c)).length;
  return [...others].sort((a, b) => shared(b) - shared(a)).slice(0, 3);
}

function RelatedCard({ p, i }: { p: Project; i: number }) {
  const m = p.metrics.find((x) => x.value && x.label);
  return (
    <Link to={`/projects/${p.slug}`} className="project-card group flex flex-col overflow-hidden rounded-2xl border border-rule bg-white transition-[border-color,transform] duration-200 hover:-translate-y-1 hover:border-brown">
      <div className="card-media relative aspect-[16/10] overflow-hidden">
        <ProjectCover project={p} alt={i} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">{p.categories[0]}</p>
        <p className="mt-1.5 font-serif text-lg leading-snug text-ink group-hover:text-accent">{p.title}</p>
        {p.challenge && <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-ink-soft">{p.challenge}</p>}
        <p className="mt-auto flex items-center justify-between pt-3 text-[13px] font-medium text-accent">
          {p.dashboard ? "View dashboard" : "View case study"}
          {m && <span className="font-serif text-base font-normal tabular-nums text-ink">{m.value}</span>}
          <span className="card-arrow" aria-hidden>
            →
          </span>
        </p>
      </div>
    </Link>
  );
}

/**
 * The end of a case study: back to the work (with the visitor's filter), back to the coffee chat
 * (still where they left it), previous / next, and related projects with their covers.
 */
export function RelatedProjects({ project }: { project: Project }) {
  const i = projects.indexOf(project);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const inChat = chatInProgress();
  const link = "nav-link inline-flex min-h-11 items-center text-sm font-medium text-accent hover:text-accent-deep";

  return (
    <section aria-labelledby="more-work" className="mt-20 border-t border-ink pt-8">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <Link to={homeHref("projects")} className={link}>
          ← Back to all projects
        </Link>
        <Link to={homeHref("chat")} className={link}>
          {inChat ? "↩ Return to our coffee chat" : "Start a coffee chat"}
        </Link>
      </div>

      <nav aria-label="Previous and next project" className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          { p: prev, dir: "Previous project", arrow: "←" },
          { p: next, dir: "Next project", arrow: "→" },
        ].map(({ p, dir, arrow }) => (
          <Link
            key={dir}
            to={`/projects/${p.slug}`}
            className={`group rounded-2xl border border-rule px-5 py-4 transition-colors duration-200 hover:border-brown hover:bg-white ${arrow === "→" ? "sm:text-right" : ""}`}
          >
            <span className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">{dir}</span>
            <span className="mt-1 block font-serif text-xl leading-snug text-ink group-hover:text-accent">
              {arrow === "←" && <span className="mr-1.5 inline-block transition-transform duration-200 group-hover:-translate-x-1">←</span>}
              {p.title}
              {arrow === "→" && <span className="ml-1.5 inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>}
            </span>
          </Link>
        ))}
      </nav>

      <h2 id="more-work" className="mt-14 font-serif text-section text-ink">
        Related work
      </h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {related(project).map((p, j) => (
          <RelatedCard key={p.slug} p={p} i={j} />
        ))}
      </div>
    </section>
  );
}
