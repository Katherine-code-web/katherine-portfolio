import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { DashboardEmbed } from "../components/DashboardEmbed";
import { Dashboard } from "../components/dashboards";
import { Container } from "../components/Layout";
import { Highlight } from "../components/Highlight";
import { KindTag } from "../components/KindTag";
import { Tag } from "../components/Tag";
import { formatMonth, getProject, getRepoInfo, githubUrl, profile, projects } from "../lib/data";
import NotFound from "./NotFound";

/** Literal class names so Tailwind can detect them. */
const metricCols: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-6">
      <h2 className="font-serif text-[1.75rem] text-ink">{title}</h2>
      <div className="mt-3 text-[17px] leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-ink-faint">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

const link = "font-medium text-accent underline underline-offset-4 hover:text-accent-deep";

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
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const tools = project.tools.filter(Boolean);
  const meta = [project.period, ...project.categories].filter(Boolean).join(" · ");
  const showEmbed = project.embed && !!project.demoUrl;

  const linkItems = [
    project.demoUrl && { href: project.demoUrl, label: "Live demo" },
    project.links.report && { href: project.links.report, label: "Report" },
    project.links.github && { href: githubUrl(project.links.github), label: "Code on GitHub" },
  ].filter(Boolean) as { href: string; label: string }[];

  const sections = [
    project.problem && { id: "challenge", title: "What was the problem?" },
    project.role && { id: "role", title: "What did I do?" },
    approach.length > 0 && { id: "method", title: "How did I approach it?" },
    findings.length > 0 && { id: "findings", title: "What did I find?" },
    (impact.length > 0 || metrics.length > 0) && { id: "results", title: "What was the outcome?" },
    takeaways.length > 0 && { id: "takeaways", title: "What I’d take forward" },
    tools.length > 0 && { id: "tools", title: "Tools & skills" },
  ].filter(Boolean) as { id: string; title: string }[];

  return (
    <article className="py-12">
      <Container size="narrow">
        <Link to="/#projects" className="text-sm text-accent underline underline-offset-4 hover:text-accent-deep">
          ← All projects
        </Link>

        <header className="mt-8">
          {meta && <p className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep leading-relaxed">{meta}</p>}
          <h1 className="mt-4 font-serif text-section leading-tight text-balance text-ink sm:text-[3.25rem]">{project.title}</h1>
          {project.summary && <p className="mt-4 text-xl leading-relaxed text-ink-soft">{project.summary}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-paper transition-colors hover:bg-accent-deep">
                Try the live demo ↗
              </a>
            )}
            {project.categories.map((c) => (
              <Link key={c} to={`/?category=${encodeURIComponent(c)}#projects`} className="text-accent underline underline-offset-4 hover:text-accent-deep">
                More {c} →
              </Link>
            ))}
          </div>
        </header>

        {metrics.length > 0 && (
          <dl className={`mt-10 grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule ${metricCols[metrics.length] ?? metricCols[4]}`}>
            {metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse justify-end bg-white px-5 py-5">
                <dt className="mt-1.5 text-xs leading-snug text-ink-faint">
                  {m.label}
                  <KindTag kind={m.kind} className="mt-1.5 block w-fit" />
                </dt>
                <dd>
                  <Highlight className="font-serif text-3xl tabular-nums text-ink">{m.value}</Highlight>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {project.dashboard ? (
          <Dashboard id={project.dashboard} />
        ) : showEmbed ? (
          <DashboardEmbed src={project.demoUrl!} title={project.title} />
        ) : (
          project.cover && <img src={project.cover} alt={`${project.title}, screenshot`} className="mt-10 w-full rounded-2xl border border-rule" />
        )}

        {sections.length > 2 && (
          <nav aria-label="On this page" className="mt-12 border-y border-rule py-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-faint">On this page</p>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {sections.map((x) => (
                <li key={x.id}>
                  <a href={`#${x.id}`} className="text-accent hover:underline hover:underline-offset-4">
                    {x.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {project.problem && (
          <Block id="challenge" title="What was the problem?">
            <p>{project.problem}</p>
          </Block>
        )}
        {project.role && (
          <Block id="role" title="What did I do?">
            <p>{project.role}</p>
          </Block>
        )}
        {approach.length > 0 && (
          <Block id="method" title="How did I approach it?">
            <Bullets items={approach} />
          </Block>
        )}
        {findings.length > 0 && (
          <Block id="findings" title="What did I find?">
            <Bullets items={findings} />
          </Block>
        )}
        {impact.length > 0 && (
          <Block id="results" title="What was the outcome?">
            <Bullets items={impact} />
          </Block>
        )}
        {takeaways.length > 0 && (
          <Block id="takeaways" title="What I’d take forward">
            <Bullets items={takeaways} />
          </Block>
        )}

        {(tools.length > 0 || linkItems.length > 0) && (
          <aside id="tools" className="mt-12 grid scroll-mt-6 gap-6 border-t-2 border-ink pt-6 sm:grid-cols-2">
            {tools.length > 0 && (
              <div>
                <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-ink-soft">Tools & skills</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[...new Set([...tools, ...project.tags])].map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </div>
            )}
            {linkItems.length > 0 && (
              <div>
                <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-ink-soft">Links</h2>
                <ul className="mt-2 space-y-1 text-sm">
                  {linkItems.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} target="_blank" rel="noreferrer" className={link}>
                        {l.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
                {repo && (
                  <p className="mt-3 font-mono text-xs text-ink-faint tabular-nums">
                    {[
                      repo.stars > 0 && `★ ${repo.stars}`,
                      repo.forks > 0 && `${repo.forks} forks`,
                      repo.language,
                      `updated ${formatMonth(repo.pushedAt)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            )}
          </aside>
        )}

        {next && next !== project && (
          <Link to={`/projects/${next.slug}`} className="group mt-16 block border-t border-rule pt-6">
            <span className="text-[11px] uppercase tracking-[0.12em] text-ink-faint">Next project</span>
            <span className="mt-1 block font-serif text-2xl text-ink group-hover:text-accent">
              {next.title} <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
            </span>
          </Link>
        )}
      </Container>
    </article>
  );
}
