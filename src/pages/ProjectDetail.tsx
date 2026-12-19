import { useEffect } from "react";
import { Link, useParams } from "react-router";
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
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <div className="mt-3 leading-relaxed text-slate-700">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-slate-400">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProject(slug);

  useEffect(() => {
    if (project) document.title = `${project.title} · ${profile.name}`;
  }, [project]);

  if (!project) return <NotFound />;

  const repo = getRepoInfo(project);
  const { links } = project;
  const linkItems = [
    links.demo && { href: links.demo, label: "Live demo" },
    links.report && { href: links.report, label: "Report" },
    links.github && { href: githubUrl(links.github), label: "Code on GitHub" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <article className="py-12">
      <Container size="narrow">
        <Link to="/#projects" className="text-sm text-slate-500 hover:text-slate-900">
          ← All projects
        </Link>

        <header className="mt-6">
          <div className="text-sm text-slate-500">
            {project.period} · {project.role}
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{project.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">{project.summary}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <Link key={t} to={`/?tag=${encodeURIComponent(t)}#projects`} className="hover:opacity-75">
                <Tag>{t}</Tag>
              </Link>
            ))}
          </div>
        </header>

        {project.metrics.length > 0 && (
          <dl
            className={`mt-8 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 ${metricCols[project.metrics.length] ?? metricCols[4]}`}
          >
            {project.metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse justify-end bg-white p-4">
                <dt className="mt-1 text-xs text-slate-500">{m.label}</dt>
                <dd className="text-2xl font-semibold tabular-nums text-accent-700">{m.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {project.cover && (
          <img src={project.cover} alt={project.title} className="mt-8 w-full rounded-xl border border-slate-200" />
        )}

        <Block title="The question">
          <p>{project.problem}</p>
        </Block>
        <Block title="Approach">
          <Bullets items={project.approach} />
        </Block>
        <Block title="Impact">
          <Bullets items={project.impact} />
        </Block>

        <aside className="mt-12 grid gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Tools</h2>
            <p className="mt-2 text-sm text-slate-700">{project.tools.join(" · ")}</p>
          </div>
          {linkItems.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Links</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {linkItems.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noreferrer" className="font-medium text-accent-700 hover:underline">
                      {l.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
              {repo && (
                <p className="mt-3 text-xs text-slate-500 tabular-nums">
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
      </Container>
    </article>
  );
}
