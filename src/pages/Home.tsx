import { useEffect } from "react";
import { Container } from "../components/Layout";
import { FunnelTeaser } from "../components/FunnelTeaser";
import { HeroStats } from "../components/HeroStats";
import { ProjectGrid } from "../components/ProjectGrid";
import { QueryConsole } from "../components/QueryConsole";
import { allCategories, profile, projects } from "../lib/data";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 py-14">
      <Container>
        <h2 className="mb-6 font-serif text-2xl text-ink">{title}</h2>
        {children}
      </Container>
    </section>
  );
}

export default function Home() {
  useEffect(() => {
    document.title = [profile.name, profile.title].filter(Boolean).join(" · ");
  }, []);

  const funnelProject = projects.find((p) => p.dashboard === "ga4-funnel");

  return (
    <>
      <section className="border-b border-rule">
        <Container className="py-14 sm:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_26rem]">
            <div>
              {profile.title && <p className="font-mono text-xs uppercase tracking-wider text-ink-faint">{profile.title}</p>}
              <h1 className="mt-3 font-serif text-4xl leading-tight text-balance text-ink sm:text-5xl">{profile.name}</h1>
              {profile.tagline && <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">{profile.tagline}</p>}

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <a href="#projects" className="font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
                  See projects ↓
                </a>
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
                    {profile.email}
                  </a>
                )}
                {profile.links.linkedin && (
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
                    LinkedIn
                  </a>
                )}
              </div>
              <p className="mt-8 hidden font-mono text-xs text-ink-faint lg:block">Pick a question in the console →</p>
            </div>

            <QueryConsole />
          </div>

          {profile.highlights && <HeroStats stats={profile.highlights} />}
        </Container>
      </section>

      {funnelProject && (
        <Section id="sample" title="Try one: where an online store loses its buyers">
          <p className="-mt-3 mb-8 max-w-2xl text-sm leading-relaxed text-ink-soft">
            A live piece of my e-commerce funnel dashboard, built from Google’s public GA4 sample data. Hover, tap or tab through the steps.
          </p>
          <FunnelTeaser slug={funnelProject.slug} />
        </Section>
      )}

      <Section id="projects" title="Projects">
        <ProjectGrid projects={projects} categories={allCategories} />
      </Section>

      <div className="border-t border-rule bg-paper-deep">
        <Section id="about" title="About">
          <div className="grid gap-10 md:grid-cols-[3fr_2fr]">
            <div className="space-y-4 leading-relaxed text-ink-soft">
              {profile.about.filter(Boolean).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <dl className="space-y-5">
              {profile.skills.map((g) => (
                <div key={g.category}>
                  <dt className="font-mono text-xs uppercase tracking-wider text-ink-faint">{g.category}</dt>
                  <dd className="mt-1 text-sm text-ink">{g.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Section>
      </div>
    </>
  );
}
