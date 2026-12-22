import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { AchievementCard } from "../components/case/AchievementCard";
import { BusinessRecommendations } from "../components/case/BusinessRecommendations";
import { CaseNavMobile, CaseToc, type CaseSection } from "../components/case/CaseNav";
import { InteractivePreview, previewHint } from "../components/case/InteractivePreview";
import { KeyFindings } from "../components/case/KeyFindings";
import { KeyMetricStrip } from "../components/case/KeyMetric";
import { MethodologyTimeline } from "../components/case/MethodologyTimeline";
import { MyContribution } from "../components/case/MyContribution";
import { ProcessDiagram } from "../components/case/ProcessDiagram";
import { ProjectMetadata } from "../components/case/ProjectMetadata";
import { ProjectOverview } from "../components/case/ProjectOverview";
import { RelatedProjects } from "../components/case/RelatedProjects";
import { ResultsAndLimitations } from "../components/case/ResultsAndLimitations";
import { DashboardEmbed } from "../components/DashboardEmbed";
import { Container } from "../components/Layout";
import { Tag } from "../components/Tag";
import { formatMonth, getProject, getRepoInfo, githubUrl, profile } from "../lib/data";
import { homeHref } from "../lib/nav";
import NotFound from "./NotFound";

/** One chapter of the case study: a question as its heading, then whatever layout suits the content. */
function Chapter({ id, kicker, title, children }: { id: string; kicker?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-20 scroll-mt-16 first:mt-0 lg:scroll-mt-8">
      {kicker && <p className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep">{kicker}</p>}
      <h2 id={`${id}-h`} className="mt-2 font-serif text-[1.7rem] leading-tight text-ink sm:text-[2.1rem]">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const link = "nav-link font-medium text-accent hover:text-accent-deep";

/**
 * Case study, as an editorial long read:
 * overview (with the award first, if any) → at a glance → What was the problem? (large type) →
 * What did I do? (her part vs the team's) → How did I approach it? (process diagram + method timeline) →
 * Try it (interactive preview) → What did I find? → What was the outcome? (results beside limitations) →
 * takeaways → tools → related work. Empty sections hide. A sticky contents list follows along on desktop.
 */
export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProject(slug);

  useEffect(() => {
    if (project) document.title = `${project.title} · ${profile.name}`;
  }, [project]);

  if (!project) return <NotFound />;

  const repo = getRepoInfo(project);
  const metrics = project.metrics.filter((m) => m.value && m.label);
  const approach = project.approach.filter(Boolean);
  const impact = project.impact.filter(Boolean);
  const findings = (project.findings ?? []).filter(Boolean);
  const takeaways = (project.takeaways ?? []).filter(Boolean);
  const limitations = (project.limitations ?? []).filter(Boolean);
  const process = (project.process ?? []).filter(Boolean);
  const tools = project.tools.filter(Boolean);
  const hasPreview = !!project.preview && (project.preview !== "walkthrough" || approach.length > 0);
  // A header picture only where the preview doesn't already show the product.
  const headerImage = !project.dashboard && !!project.cover && (!project.preview || project.preview === "timori-tiers");
  const showEmbed = project.embed && !!project.demoUrl;
  const hasImplications = Object.values(project.implications ?? {}).some((v) => (v ?? []).some(Boolean));

  const linkItems = [
    project.demoUrl && { href: project.demoUrl, label: "Live demo" },
    project.links.report && { href: project.links.report, label: "Report" },
    project.links.github && { href: githubUrl(project.links.github), label: "Code on GitHub" },
  ].filter(Boolean) as { href: string; label: string }[];

  const sections = [
    project.problem && { id: "challenge", title: "What was the problem?" },
    project.role && { id: "role", title: "What did I do?" },
    approach.length > 0 && { id: "method", title: project.team ? "How did we approach it?" : "How did I approach it?" },
    hasPreview && { id: "preview", title: project.previewTitle || "Explore it" },
    findings.length > 0 && { id: "findings", title: project.findingsKind === "projection" ? "What did the model find?" : "What did I find?" },
    hasImplications && { id: "recommendations", title: "What would I recommend?" },
    (impact.length > 0 || limitations.length > 0) && { id: "results", title: "What was the outcome?" },
    takeaways.length > 0 && { id: "takeaways", title: "What I’d take forward" },
    (tools.length > 0 || linkItems.length > 0) && { id: "tools", title: "Tools & links" },
  ].filter(Boolean) as CaseSection[];
  const title = (id: string) => sections.find((s) => s.id === id)?.title ?? "";

  return (
    <article className="pt-8 pb-16 sm:pt-10">
      <Container>
        <Link to={homeHref("projects")} className="nav-link text-sm text-accent hover:text-accent-deep">
          ← All projects
        </Link>

        <div className="mt-8 grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_12.5rem]">
          <div className="min-w-0">
            <ProjectOverview project={project} />

            {project.achievement && (
              <div className="mt-8 max-w-xl">
                <AchievementCard achievement={project.achievement} />
              </div>
            )}

            <div className="mt-10">
              <ProjectMetadata project={project} />
            </div>
            <div className="mt-8">
              <KeyMetricStrip metrics={metrics} />
            </div>

            {headerImage && <img src={project.cover} alt={`${project.title}, screenshot`} className="mt-10 w-full rounded-2xl border border-rule" />}
            {showEmbed && <DashboardEmbed src={project.demoUrl!} title={project.title} />}

            {sections.length > 2 && <CaseNavMobile sections={sections} />}

            <div className="mt-14 lg:mt-20">
              {project.problem && (
                <Chapter id="challenge" kicker="The challenge" title={title("challenge")}>
                  <p className="max-w-[34ch] font-serif text-[1.35rem] leading-[1.45] text-ink sm:max-w-[40ch] sm:text-[1.55rem]">{project.problem}</p>
                </Chapter>
              )}

              {project.role && (
                <Chapter id="role" kicker="My contribution" title={title("role")}>
                  <MyContribution project={project} />
                </Chapter>
              )}

              {approach.length > 0 && (
                <Chapter id="method" kicker={project.team ? "Team methodology" : "Methodology"} title={title("method")}>
                  {process.length > 0 && (
                    <div className="mb-10">
                      <ProcessDiagram steps={process} />
                    </div>
                  )}
                  <div className="max-w-[68ch]">
                    <MethodologyTimeline steps={approach} />
                  </div>
                </Chapter>
              )}

              {hasPreview && (
                <Chapter id="preview" kicker="Interactive preview" title={title("preview")}>
                  <p className="-mt-2 mb-5 text-[15px] text-ink-soft">{previewHint[project.preview!]}</p>
                  <InteractivePreview project={project} />
                </Chapter>
              )}

              {findings.length > 0 && (
                <Chapter id="findings" kicker="Key findings" title={title("findings")}>
                  <KeyFindings items={findings} kind={project.findingsKind} />
                </Chapter>
              )}

              {hasImplications && (
                <Chapter id="recommendations" kicker="Business recommendations" title={title("recommendations")}>
                  <BusinessRecommendations implications={project.implications!} />
                </Chapter>
              )}

              {(impact.length > 0 || limitations.length > 0) && (
                <Chapter id="results" kicker="Results & limitations" title={title("results")}>
                  <ResultsAndLimitations results={impact} limitations={limitations} />
                </Chapter>
              )}

              {takeaways.length > 0 && (
                <Chapter id="takeaways" kicker="Takeaways" title={title("takeaways")}>
                  <ul className="max-w-3xl space-y-3 text-[17px] leading-relaxed text-ink-soft">
                    {takeaways.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </Chapter>
              )}

              {(tools.length > 0 || linkItems.length > 0) && (
                <Chapter id="tools" title={title("tools")}>
                  <div className="grid gap-8 sm:grid-cols-[2fr_1fr]">
                    {tools.length > 0 && (
                      <div className="flex flex-wrap content-start gap-1.5">
                        {[...new Set([...tools, ...project.tags])].map((t) => (
                          <Tag key={t}>{t}</Tag>
                        ))}
                      </div>
                    )}
                    {linkItems.length > 0 && (
                      <div>
                        <ul className="space-y-1 text-sm">
                          {linkItems.map((l) => (
                            <li key={l.label}>
                              <a href={l.href} target="_blank" rel="noreferrer" className={`${link} inline-flex min-h-11 items-center sm:min-h-0`}>
                                {l.label} ↗
                              </a>
                            </li>
                          ))}
                        </ul>
                        {repo && (
                          <p className="mt-3 font-mono text-xs text-ink-faint tabular-nums">
                            {[repo.stars > 0 && `★ ${repo.stars}`, repo.forks > 0 && `${repo.forks} forks`, repo.language, `updated ${formatMonth(repo.pushedAt)}`]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </Chapter>
              )}
            </div>
          </div>

          {sections.length > 2 && (
            <aside className="hidden lg:block">
              <CaseToc sections={sections} />
            </aside>
          )}
        </div>

        <RelatedProjects project={project} />
      </Container>
    </article>
  );
}
