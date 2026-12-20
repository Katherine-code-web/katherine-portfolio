import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { DashboardEmbed } from "../components/DashboardEmbed";
import { Dashboard } from "../components/dashboards";
import { Container } from "../components/Layout";
import { Tag } from "../components/Tag";
import { formatMonth, getProject, getRepoInfo, githubUrl, profile } from "../lib/data";
import NotFound from "./NotFound";

/** Literal class names so Tailwind can detect them. */
const metricCols: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      <div className="mt-3 leading-relaxed text-ink-soft">{children}</div>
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

const link = "font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-deep";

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
  const tools = project.tools.filter(Boolean);
  const meta = [project.period, project.role].filter(Boolean).join(" · ");
  const showEmbed = project.embed && !!project.demoUrl;

  const linkItems = [
    project.demoUrl && { href: project.demoUrl, label: "Live demo" },
    project.links.report && { href: project.links.report, label: "Report" },
    project.links.github && { href: githubUrl(project.links.github), label: "Code on GitHub" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <article className="py-12">
      <Container size="narrow">
        <Link to="/#projects" className="text-sm text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
          ← All projects
        </Link>

        <header className="mt-8">
          {meta && <p className="font-mono text-xs uppercase tracking-wider text-ink-faint leading-relaxed">{meta}</p>}
          <h1 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl">{project.title}</h1>
          {project.summary && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{project.summary}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            {project.categories.map((c) => (
              <Link
                key={c}
                to={`/?category=${encodeURIComponent(c)}#projects`}
                className="text-sm text-cobalt underline underline-offset-4 hover:text-cobalt-deep"
              >
                More {c} →
              </Link>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        </header>

        {metrics.length > 0 && (
          <dl className={`mt-8 grid border-y-2 border-ink ${metricCols[metrics.length] ?? metricCols[4]}`}>
            {metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse justify-end border-b border-rule px-1 py-4 last:border-b-0 sm:border-b-0">
                <dt className="mt-1.5 text-xs leading-snug text-ink-faint">{m.label}</dt>
                <dd>
                  <span className="highlight font-mono text-xl font-semibold tabular-nums text-ink">{m.value}</span>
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
          project.cover && <img src={project.cover} alt={project.title} className="mt-8 w-full border border-rule" />
        )}

        {project.problem && (
          <Block title="The question">
            <p>{project.problem}</p>
          </Block>
        )}
        {approach.length > 0 && (
          <Block title="Approach">
            <Bullets items={approach} />
          </Block>
        )}
        {impact.length > 0 && (
          <Block title="Impact">
            <Bullets items={impact} />
          </Block>
        )}

        {(tools.length > 0 || linkItems.length > 0) && (
          <aside className="mt-12 grid gap-6 border-t-2 border-ink pt-6 sm:grid-cols-2">
            {tools.length > 0 && (
              <div>
                <h2 className="font-mono text-xs uppercase tracking-wider text-ink-faint">Tools</h2>
                <p className="mt-2 text-sm text-ink">{tools.join(" · ")}</p>
              </div>
            )}
            {linkItems.length > 0 && (
              <div>
                <h2 className="font-mono text-xs uppercase tracking-wider text-ink-faint">Links</h2>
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
      </Container>
    </article>
  );
}
