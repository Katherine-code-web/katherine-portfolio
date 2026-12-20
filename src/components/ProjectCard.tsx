import { Link } from "react-router";
import type { Project } from "../types";
import { DashboardCover } from "./dashboards/covers";
import { Highlight } from "./Highlight";
import { Tag } from "./Tag";

function Result({ value, label }: { value: string; label: string }) {
  return (
    <p className="mt-auto pt-6">
      <Highlight className="font-serif text-[1.75rem] tabular-nums text-ink">{value}</Highlight>
      <span className="mt-1 block text-xs leading-snug text-ink-faint">{label}</span>
    </p>
  );
}

interface Props {
  project: Project;
  /** Position in the visible list: drives the entrance stagger. */
  index: number;
  /** Large card: spans two columns, with its headline result set beside the text. */
  featured?: boolean;
  /** Marked as the best match for the current filter. */
  best?: boolean;
}

/**
 * One project in the grid: cover, category, title, summary, skills, headline result, CTA.
 * The whole card opens the case study; the live-demo link sits above it.
 */
export function ProjectCard({ project, index, featured, best }: Props) {
  const headline = project.metrics.find((m) => m.value && m.label);
  const skills = project.tools.filter(Boolean).slice(0, featured ? 5 : 3);
  const kind = project.dashboard ? "Interactive dashboard" : project.demoUrl ? "Live demo" : "";

  return (
    <li
      style={{ animationDelay: `${index * 80}ms` }}
      className={`project-card msg-in group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-[border-color,transform] duration-200 hover:-translate-y-1 hover:border-brown ${
        best ? "border-sage-deep" : "border-rule"
      } ${featured ? "md:col-span-2" : ""}`}
    >
      <div className={`overflow-hidden bg-oat ${featured ? "aspect-[16/10] md:aspect-[16/8]" : "aspect-[16/10]"}`}>
        {project.cover ? (
          <img
            src={project.cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          project.dashboard && <DashboardCover id={project.dashboard} />
        )}
      </div>

      <div className={`flex flex-1 ${featured ? "flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-end" : "flex-col p-5 sm:p-6"}`}>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-eyebrow uppercase tracking-[0.14em]">
            {best && <span className="rounded-full bg-sage-soft px-2 py-0.5 font-semibold text-sage-deep">Best match</span>}
            <span className="text-sage-deep">{project.categories.join(" · ")}</span>
            {kind && <span className="text-ink-faint">{kind}</span>}
          </div>

          <h3 className={`mt-3 font-serif leading-[1.15] text-balance text-ink ${featured ? "text-[2rem]" : "text-[1.375rem]"}`}>
            <Link
              to={`/projects/${project.slug}`}
              className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
            >
              {project.title}
            </Link>
          </h3>
          {project.summary && (
            <p className={`mt-2.5 leading-relaxed text-ink-soft ${featured ? "max-w-xl" : "line-clamp-3 text-[15px]"}`}>{project.summary}</p>
          )}

          {skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {skills.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          )}

          {!featured && headline && <Result value={headline.value} label={headline.label} />}
          <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-sm ${featured ? "mt-6" : "mt-5"}`}>
            <span className="font-medium text-accent">
              {project.dashboard ? "Explore the dashboard" : "View case study"} <span className="card-arrow inline-block">→</span>
            </span>
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noreferrer" className="nav-link relative z-10 text-accent hover:text-accent-deep">
                Live demo ↗
              </a>
            )}
          </div>
        </div>
        {featured && headline && (
          <p className="md:w-56 md:shrink-0 md:text-right">
            <Highlight className="font-serif text-[3rem] leading-none tabular-nums text-ink">{headline.value}</Highlight>
            <span className="mt-2 block text-[13px] leading-snug text-ink-soft">{headline.label}</span>
          </p>
        )}
      </div>
    </li>
  );
}
