import { Link } from "react-router";
import type { Project } from "../../types";

/** Case study opening: eyebrow (period and categories), title, the one-sentence summary and the main action. */
export function ProjectOverview({ project }: { project: Project }) {
  const meta = [project.period, ...project.categories].filter(Boolean).join(" · ");
  return (
    <header>
      {meta && <p className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep leading-relaxed">{meta}</p>}
      <h1 className="mt-4 max-w-[18ch] font-serif text-section leading-[1.08] text-balance text-ink sm:text-[3.4rem]">{project.title}</h1>
      {project.summary && <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink-soft">{project.summary}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {project.demoUrl && (
          <a href={project.demoUrl} target="_blank" rel="noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-paper transition-colors hover:bg-accent-deep">
            Try the live demo <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">↗</span>
          </a>
        )}
        {project.dashboard && (
          <a href="#preview" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-paper transition-colors hover:bg-accent-deep">
            Try the dashboard ↓
          </a>
        )}
        {project.categories.map((c) => (
          <Link key={c} to={`/?category=${encodeURIComponent(c)}#projects`} className="nav-link text-accent hover:text-accent-deep">
            More {c} →
          </Link>
        ))}
      </div>
    </header>
  );
}
