import { Link } from "react-router";
import type { Project } from "../types";
import { DashboardCover } from "./dashboards/covers";
import { Highlight } from "./Highlight";
import { Tag } from "./Tag";

/** Grid width of a card, from the asymmetric layout in ProjectGrid. */
export type CardSize = "full" | "large" | "medium" | "half" | "small";

const span: Record<CardSize, string> = {
  full: "lg:col-span-12",
  large: "lg:col-span-7",
  medium: "lg:col-span-5",
  half: "lg:col-span-6",
  small: "lg:col-span-4",
};

interface Props {
  project: Project;
  /** Position in the visible list: drives the entrance stagger. */
  index: number;
  size: CardSize;
  /** Span both columns on tablets (the first card, when the count is odd). */
  wide?: boolean;
  /** The project Katherine picked to answer the visitor's question in the coffee chat. */
  recommended?: boolean;
}

/**
 * The preview: each project's own look.
 * dashboard: the funnel drawn from its data. figure: the headline number over the screenshot.
 * facts: the screenshot with its metrics as a strip. Otherwise the screenshot.
 * On hover (or keyboard focus) the first outcome slides up and a "View case study" pill appears.
 */
function Media({ project, size }: { project: Project; size: CardSize }) {
  const metrics = project.metrics.filter((m) => m.value && m.label);
  const headline = metrics[0];
  const insight = project.impact.find(Boolean);
  const look = project.dashboard ? "dashboard" : project.look;
  const tall = size === "large" || size === "full" ? "aspect-[16/10]" : "aspect-[4/3]";

  return (
    <div className={`card-media relative overflow-hidden bg-oat ${tall} ${size === "full" ? "md:aspect-auto md:min-h-80 md:w-[58%] md:shrink-0" : ""}`}>
      {look === "dashboard" && project.dashboard ? (
        <div className="absolute inset-0">
          <DashboardCover id={project.dashboard} />
        </div>
      ) : (
        project.cover && (
          <img
            src={project.cover}
            alt=""
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-top ${look === "figure" ? "opacity-20 blur-[2px] saturate-50" : ""}`}
          />
        )
      )}

      {look === "figure" && headline && (
        <div className="absolute inset-0 flex flex-col justify-end bg-paper/55 p-5 sm:p-7">
          <p className="font-serif text-[clamp(2.75rem,2rem+3vw,4.5rem)] leading-none tabular-nums text-ink">{headline.value}</p>
          <p className="mt-2 max-w-xs text-sm leading-snug text-ink-soft">{headline.label}</p>
        </div>
      )}

      {look === "facts" && metrics.length > 1 && (
        <dl className="absolute inset-x-3 bottom-3 grid grid-cols-4 gap-px overflow-hidden rounded-xl border border-rule bg-rule">
          {metrics.slice(0, 4).map((m) => (
            <div key={m.label} className="flex flex-col-reverse bg-paper/95 px-2 py-2 text-center">
              <dt className="mt-1 truncate text-[11px] text-ink-faint">{m.label.split(" (")[0].split(" ").pop()}</dt>
              <dd className="font-serif text-xl leading-none tabular-nums text-ink">{m.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <span aria-hidden className="card-pill absolute top-3 right-3 rounded-full border border-rule bg-white px-3 py-1.5 text-xs font-medium text-ink">
        View case study →
      </span>
      {insight && (
        <p aria-hidden className="card-insight absolute inset-x-0 bottom-0 border-t border-rule bg-paper/95 px-5 py-4 text-sm leading-snug text-ink">
          <span className="line-clamp-3">{insight}</span>
        </p>
      )}
    </div>
  );
}

/** One project in the grid: its own preview, category, title, summary, skills, a result, links. */
export function ProjectCard({ project, index, size, wide, recommended }: Props) {
  const metrics = project.metrics.filter((m) => m.value && m.label);
  const look = project.dashboard ? "dashboard" : project.look;
  // The figure look already shows the headline number, and facts shows them all: pick a result the preview doesn't.
  const result = look === "facts" ? undefined : look === "figure" ? metrics[1] : metrics[0];
  const skills = project.tools.filter(Boolean).slice(0, size === "small" ? 3 : 4);
  const kind = project.dashboard ? "Interactive dashboard" : project.demoUrl ? "Live demo" : "";
  const big = size === "full" || size === "large";

  return (
    <li
      style={{ animationDelay: `${index * 80}ms` }}
      className={`project-card msg-in group relative flex overflow-hidden rounded-2xl border bg-white transition-[border-color,transform] duration-200 hover:-translate-y-1 ${
        recommended ? "ring-once border-sage-deep" : "border-rule hover:border-brown"
      } ${size === "full" ? "flex-col md:flex-row" : "flex-col"} ${span[size]} ${wide ? "md:col-span-2" : ""}`}
    >
      <Media project={project} size={size} />

      <div className={`flex flex-1 flex-col ${big ? "p-6 sm:p-7" : "p-5 sm:p-6"}`}>
        {recommended && <p className="-mt-1 mb-2 font-hand text-xl text-sage-deep">★ Recommended for your question</p>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-eyebrow uppercase tracking-[0.14em]">
          <span className="text-sage-deep">{project.categories.join(" · ")}</span>
          {kind && <span className="text-ink-faint">{kind}</span>}
        </div>

        <h3 className={`mt-3 font-serif leading-[1.15] text-balance text-ink ${big ? "text-[1.875rem]" : "text-[1.375rem]"}`}>
          <Link
            to={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {project.title}
          </Link>
        </h3>
        {project.summary && (
          <p className={`mt-2.5 leading-relaxed text-ink-soft ${big ? "max-w-xl" : "line-clamp-3 text-[15px]"}`}>{project.summary}</p>
        )}

        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}

        {result && (
          <p className="mt-auto pt-6">
            <Highlight className={`font-serif tabular-nums text-ink ${big ? "text-[2.25rem]" : "text-[1.75rem]"}`}>{result.value}</Highlight>
            <span className="mt-1 block text-xs leading-snug text-ink-faint">{result.label}</span>
          </p>
        )}
        <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-sm ${result ? "mt-5" : "mt-auto pt-6"}`}>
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
    </li>
  );
}
