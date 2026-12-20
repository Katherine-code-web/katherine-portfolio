import { Link } from "react-router";
import type { Project } from "../types";
import { Highlight } from "./Highlight";
import { KindTag } from "./KindTag";
import { ProjectCover } from "./ProjectCover";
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

/** What the card opens, in the visitor's terms. */
export function primaryAction(p: Project) {
  return p.dashboard ? "View dashboard" : "View case study";
}

/**
 * One project: its own cover, then challenge / contribution / insight, the key number (tagged with what kind of
 * number it is), skills and links. The whole card opens the case study; "Live demo" sits above it.
 * Hover: the cover zooms a little, the border warms, the arrow moves, and a label says what opens.
 * Cards carry a view-transition-name so they glide to new places when the filter changes.
 */
export function ProjectCard({ project, index, size, wide, recommended }: Props) {
  const metrics = project.metrics.filter((m) => m.value && m.label);
  // The scenario cover already shows the headline number and the report shows them all: pick one the cover doesn't.
  const result = project.look === "report" ? undefined : project.look === "scenario" ? metrics[1] : metrics[0];
  const skills = project.tools.filter(Boolean).slice(0, size === "small" ? 3 : 4);
  const kind = project.dashboard ? "Interactive dashboard" : project.demoUrl ? "Live demo" : "";
  const big = size === "full" || size === "large";
  const action = primaryAction(project);
  const rows = [
    { k: "Challenge", v: project.challenge },
    { k: "My contribution", v: project.contribution },
    { k: "Key insight", v: project.insight },
  ].filter((r) => r.v);
  const tall = big ? "aspect-[16/10]" : "aspect-[4/3]";

  return (
    <li
      style={{ animationDelay: `${index * 80}ms`, viewTransitionName: `card-${project.slug}` }}
      className={`project-card msg-in group relative flex overflow-hidden rounded-2xl border bg-white transition-[border-color,transform] duration-200 hover:-translate-y-1 ${
        recommended ? "ring-once border-sage-deep" : "border-rule hover:border-brown"
      } ${size === "full" ? "flex-col md:flex-row" : "flex-col"} ${span[size]} ${wide ? "md:col-span-2" : ""}`}
    >
      <div className={`card-media relative shrink-0 overflow-hidden ${tall} ${size === "full" ? "md:aspect-auto md:min-h-80 md:w-[56%]" : ""}`}>
        <ProjectCover project={project} alt={index} />
        <span aria-hidden className="card-pill absolute top-3 right-3 z-20 rounded-full border border-rule bg-white px-3 py-1.5 text-xs font-medium text-ink">
          {action} →
        </span>
      </div>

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

        {rows.length > 0 ? (
          <dl className={`mt-4 grid gap-3 ${big ? "text-[15px]" : "text-[14px]"}`}>
            {rows.map((r) => (
              <div key={r.k}>
                <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-faint">{r.k}</dt>
                <dd className={`mt-0.5 leading-snug ${r.k === "Key insight" ? "text-ink" : "text-ink-soft"} ${big ? "" : "line-clamp-3"}`}>{r.v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          project.summary && <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-ink-soft">{project.summary}</p>
        )}

        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}

        {result && (
          <div className="mt-auto pt-6">
            <Highlight className={`font-serif tabular-nums text-ink ${big ? "text-[2.25rem]" : "text-[1.75rem]"}`}>{result.value}</Highlight>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-snug text-ink-faint">
              <span>{result.label}</span>
              <KindTag kind={result.kind} />
            </p>
          </div>
        )}
        <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-sm ${result ? "mt-5" : "mt-auto pt-6"}`}>
          <span className="font-medium text-accent">
            {action} <span className="card-arrow inline-block">→</span>
          </span>
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noreferrer" className="nav-link relative z-10 inline-flex min-h-11 items-center text-accent hover:text-accent-deep sm:min-h-0">
              Live demo ↗
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
