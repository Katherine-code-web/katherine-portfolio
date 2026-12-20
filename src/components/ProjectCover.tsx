import type { Project } from "../types";
import { DashboardMock } from "./dashboards/covers";
import { KindTag } from "./KindTag";

/** A minimal browser window: three dots and the address, then the page. Sits on the cover's ground like a screenshot. */
function BrowserFrame({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="cover-art absolute inset-x-[6%] top-[9%] -bottom-px flex flex-col overflow-hidden rounded-t-xl border border-b-0 border-rule bg-white shadow-[0_12px_28px_-18px_rgba(48,43,39,0.4)]">
      <div className="flex h-6 shrink-0 items-center gap-1.5 border-b border-rule bg-paper-deep px-2.5" aria-hidden>
        <span className="size-1.5 rounded-full bg-rule" />
        <span className="size-1.5 rounded-full bg-rule" />
        <span className="size-1.5 rounded-full bg-rule" />
        <span className="ml-2 min-w-0 flex-1 truncate rounded-full bg-white px-2 text-[9px] leading-4 text-ink-faint">{url}</span>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}

const host = (u?: string) => {
  try {
    return u ? new URL(u).host : "";
  } catch {
    return "";
  }
};

/** Business strategy: the model's projection against its target. Only the published endpoints are drawn. */
function ScenarioCover({ project }: { project: Project }) {
  const s = project.scenario!;
  const headline = project.metrics.find((m) => m.value && m.label);
  const max = Math.max(s.from.y, s.to.y, s.target.y) * 1.08;
  const y = (v: number) => 92 - (v / max) * 78; // viewBox units: 0–100
  return (
    <div className="cover-art absolute inset-0 flex flex-col p-[6%]">
      {headline && (
        <div>
          <p className="font-serif text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-none tabular-nums text-ink">{headline.value}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[12px] leading-snug text-ink-soft">
            {headline.label} <KindTag kind={headline.kind} />
          </p>
        </div>
      )}
      <div className="relative mt-auto h-[52%]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <line x1="0" x2="100" y1="92" y2="92" stroke="var(--color-rule)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <line x1="0" x2="100" y1={y(s.target.y)} y2={y(s.target.y)} stroke="var(--color-sage-deep)" strokeWidth="1.2" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
          <line x1="6" x2="94" y1={y(s.from.y)} y2={y(s.to.y)} stroke="var(--color-brown)" strokeWidth="1.6" strokeDasharray="1 3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brown" style={{ left: "6%", top: `${y(s.from.y)}%` }} />
        <span className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brown" style={{ left: "94%", top: `${y(s.to.y)}%` }} />
        <span className="absolute right-0 text-[10px] text-sage-deep" style={{ top: `calc(${y(s.target.y)}% - 1.1rem)` }}>
          {s.target.label} {s.target.y.toLocaleString("en-US")}
        </span>
        <span className="absolute left-0 text-[10px] text-ink-soft" style={{ top: `calc(${y(s.from.y)}% + 0.5rem)` }}>
          {s.from.x}: {s.from.y.toLocaleString("en-US")}
        </span>
        <span className="absolute right-0 text-right text-[10px] text-ink-soft" style={{ top: `calc(${y(s.to.y)}% - 1.3rem)` }}>
          {s.to.x}: {s.to.y.toLocaleString("en-US")}
        </span>
        <span className="absolute bottom-0 left-0 translate-y-full pt-1 text-[10px] text-ink-faint">{s.label} · model projection</span>
      </div>
    </div>
  );
}

/** Market research: a research sheet with the project's own figures, beside the real page. */
function ReportCover({ project }: { project: Project }) {
  const metrics = project.metrics.filter((m) => m.value && m.label).slice(0, 3);
  return (
    <div className="absolute inset-0 flex gap-[4%] p-[6%] pb-0">
      <div className="cover-art relative z-10 flex w-[62%] shrink-0 flex-col gap-2.5 overflow-hidden rounded-t-lg border border-b-0 border-rule bg-white p-[5%] shadow-[0_12px_28px_-18px_rgba(48,43,39,0.4)]">
        <p className="text-[9px] uppercase tracking-[0.14em] text-sage-deep">Market sizing · research</p>
        {metrics.map((m, i) => (
          <div key={m.label} className={i > 0 ? "border-t border-rule pt-2" : ""}>
            <p className={`font-serif leading-none tabular-nums text-ink ${i === 0 ? "text-[clamp(1.5rem,1rem+1.4vw,2.25rem)]" : "text-lg"}`}>{m.value}</p>
            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-soft">{m.label}</p>
          </div>
        ))}
      </div>
      {project.cover && (
        <div className="cover-art relative mt-[10%] min-w-0 flex-1 overflow-hidden rounded-t-md border border-b-0 border-rule bg-white">
          <img src={project.cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
        </div>
      )}
    </div>
  );
}

const ground: Record<string, string> = {
  dashboard: "bg-sage-soft",
  scenario: "bg-paper-deep",
  report: "bg-oat",
  product: "bg-sage-soft",
};

/**
 * Each project type gets its own cover, built only from the project's own material:
 * analytics → the dashboard in a browser frame; strategy → the model's projection;
 * market research → a sheet of its figures; AI products → the real product in a browser frame.
 */
export function ProjectCover({ project, alt = 0 }: { project: Project; alt?: number }) {
  const look = project.dashboard ? "dashboard" : (project.look ?? "product");
  const bg = look === "product" && alt % 2 ? "bg-paper-deep" : ground[look];
  return (
    <div className={`absolute inset-0 ${bg}`}>
      {look === "dashboard" && project.dashboard && (
        <BrowserFrame url={`${project.title.split(":")[0]} · dashboard`}>
          <DashboardMock id={project.dashboard} />
        </BrowserFrame>
      )}
      {look === "scenario" && project.scenario && <ScenarioCover project={project} />}
      {look === "report" && <ReportCover project={project} />}
      {look === "product" && project.cover && (
        <BrowserFrame url={host(project.demoUrl) || project.title}>
          <img src={project.cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
        </BrowserFrame>
      )}
    </div>
  );
}
