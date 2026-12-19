import { useEffect } from "react";
import { Container } from "../components/Layout";
import { ProjectGrid } from "../components/ProjectGrid";
import { allTags, profile, projects } from "../lib/data";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 py-14">
      <Container>
        <h2 className="mb-6 text-xs font-semibold uppercase tracking-widest text-slate-500">{title}</h2>
        {children}
      </Container>
    </section>
  );
}

export default function Home() {
  useEffect(() => {
    document.title = `${profile.name} · ${profile.title}`;
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white">
        <Container className="py-20 sm:py-24">
          <p className="text-sm font-medium text-accent-700">{profile.title}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">{profile.name}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">{profile.tagline}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
            <a
              href="#projects"
              className="rounded-md bg-accent-700 px-4 py-2 font-medium text-white hover:bg-accent-600"
            >
              View projects
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:border-slate-400"
            >
              Get in touch
            </a>
            <span className="text-slate-500">{profile.location}</span>
          </div>
        </Container>
      </section>

      <Section id="projects" title="Selected projects">
        <ProjectGrid projects={projects} tags={allTags} />
      </Section>

      <div className="border-t border-slate-200 bg-slate-50/60">
        <Section id="about" title="About">
          <div className="grid gap-10 md:grid-cols-[3fr_2fr]">
            <div className="space-y-4 leading-relaxed text-slate-700">
              {profile.about.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <dl className="space-y-5">
              {profile.skills.map((g) => (
                <div key={g.category}>
                  <dt className="text-sm font-semibold text-slate-900">{g.category}</dt>
                  <dd className="mt-1 text-sm text-slate-600">{g.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Section>
      </div>
    </>
  );
}
