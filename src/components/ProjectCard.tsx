import { Link } from "react-router";
import type { Project } from "../types";
import { DashboardCover } from "./dashboards/covers";
import { Highlight } from "./Highlight";
import { Tag } from "./Tag";

/**
 * One project in the workspace grid: cover, category, title, summary, skills, headline result, CTA.
 * The whole card opens the case study; the live-demo link sits above it.
 */
export function ProjectCard({ project, featured, best }: { project: Project; featured?: boolean; best?: boolean }) {
  const headline = project.metrics.find((m) => m.value && m.label);
  const skills = project.tools.filter(Boolean).slice(0, featured ? 5 : 3);
  const kind = project.dashboard ? "Interactive dashboard" : project.demoUrl ? "Live demo" : "";

  return (
    <li className={`rise group relative flex flex-col border bg-white transition-colors hover:border-brown ${best ? "border-brown" : "border-rule"} ${featured ? "md:col-span-2" : ""}`}>
      <div className={`overflow-hidden bg-oat ${featured ? "aspect-[16/8]" : "aspect-[16/10]"}`}>
        {project.cover ? (
          <img
            src={project.cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          project.dashboard && <DashboardCover id={project.dashboard} />
        )}
      </div>

      <div className={`flex flex-1 flex-col ${featured ? "p-6 sm:p-7" : "p-5"}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.1em]">
          {best && <span className="font-semibold text-accent">Best match</span>}
          <span className="text-sage-deep">{project.categories.join(" · ")}</span>
          {kind && <span className="text-ink-faint">{kind}</span>}
        </div>

        <h3 className={`mt-2 font-serif leading-tight text-ink ${featured ? "text-3xl" : "text-xl"}`}>
          <Link
            to={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 group-hover:text-accent focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {project.title}
          </Link>
        </h3>
        {project.summary && (
          <p className={`mt-2 leading-relaxed text-ink-soft ${featured ? "max-w-xl" : "line-clamp-3 text-[15px]"}`}>{project.summary}</p>
        )}

        {skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {skills.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}

        <div className="mt-auto pt-5">
          {headline && (
            <p className="mb-4">
              <Highlight className={`font-serif tabular-nums text-ink ${featured ? "text-4xl" : "text-[28px]"}`}>{headline.value}</Highlight>
              <span className="mt-1 block text-xs leading-snug text-ink-faint">{headline.label}</span>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="font-medium text-accent">{project.dashboard ? "Explore the dashboard →" : "View case study →"}</span>
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noreferrer" className="relative z-10 text-accent underline underline-offset-4 hover:text-accent-deep">
                Live demo ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
