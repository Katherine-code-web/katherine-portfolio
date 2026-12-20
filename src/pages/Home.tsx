import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import { Avatar } from "../components/Avatar";
import { FunnelTeaser } from "../components/FunnelTeaser";
import { GlanceGrid } from "../components/GlanceGrid";
import { IntroConversation } from "../components/IntroConversation";
import { Container } from "../components/Layout";
import { PortfolioGuide } from "../components/PortfolioGuide";
import { ProjectGrid } from "../components/ProjectGrid";
import { allCategories, allTags, profile, projects } from "../lib/data";

const link = "text-accent underline underline-offset-4 hover:text-accent-deep";

function Section({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 py-14 sm:py-16">
      <Container>
        {kicker && <p className="text-xs uppercase tracking-[0.14em] text-sage-deep">{kicker}</p>}
        <h2 className="mt-2 mb-7 font-serif text-3xl text-ink sm:text-4xl">{title}</h2>
        {children}
      </Container>
    </section>
  );
}

/** Skill groups, with the ones that matter for the selected project category first. */
function Skills() {
  const [params] = useSearchParams();
  const cat = params.get("category");
  const active = cat && allCategories.includes(cat) ? cat : null;
  const groups = [...profile.skills].sort(
    (a, b) => Number(!!active && !!b.categories?.includes(active)) - Number(!!active && !!a.categories?.includes(active)),
  );
  return (
    <div id="skills" className="scroll-mt-6">
      <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-ink-soft">
        Skills{active ? `, ranked for ${active}` : ""}
      </h3>
      <dl className="mt-3">
        {groups.map((g) => {
          const dim = !!active && !g.categories?.includes(active);
          return (
            <div key={g.category} className={`border-t border-rule py-3.5 transition-opacity duration-300 ${dim ? "opacity-55" : ""}`}>
              <dt className="text-sm font-semibold text-ink">{g.category}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink-soft">{g.items.join(" · ")}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export default function Home() {
  const hero = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = [profile.name, profile.title].filter(Boolean).join(" · ");
  }, []);

  const funnelProject = projects.find((p) => p.dashboard === "ga4-funnel");
  const kicker = [profile.title, profile.location].filter(Boolean).join(" · ");

  return (
    <>
      <section id="top" ref={hero} className="scroll-mt-6 border-b border-rule">
        <Container className="grid gap-8 py-8 sm:gap-10 sm:py-16 lg:grid-cols-[19rem_1fr] lg:gap-14">
          <div className="fade">
            <div className="flex items-end gap-5 lg:flex-col lg:items-stretch">
              <div className="w-24 shrink-0 sm:w-40 lg:w-full">
                <Avatar shape="arch" />
              </div>
              <div className="min-w-0">
                {kicker && <p className="text-xs uppercase tracking-[0.14em] text-sage-deep">{kicker}</p>}
                <h1 className="mt-2 font-serif text-[2rem] leading-[1.05] text-balance text-ink sm:text-5xl">{profile.name}</h1>
              </div>
            </div>
            <div>
              {profile.tagline && <p className="mt-4 leading-relaxed text-ink-soft">{profile.tagline}</p>}
              <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <a href="#projects" className={`font-medium ${link}`}>
                  Projects ↓
                </a>
                {profile.links.resume && (
                  <a href={profile.links.resume} target="_blank" rel="noreferrer" className={link}>
                    Résumé
                  </a>
                )}
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className={link}>
                    Email
                  </a>
                )}
                {profile.links.linkedin && (
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={link}>
                    LinkedIn
                  </a>
                )}
              </p>
            </div>
          </div>

          <IntroConversation />
        </Container>
      </section>

      <section aria-label="At a glance" className="pt-10">
        <Container>
          <GlanceGrid stats={profile.highlights ?? []} tiles={profile.glance} />
        </Container>
      </section>

      <Section id="projects" kicker="Selected work" title="Projects">
        <ProjectGrid projects={projects} categories={allCategories} tags={allTags} />
      </Section>

      {funnelProject && (
        <div className="border-y border-rule bg-paper-deep">
          <Section id="sample" kicker="Try one" title="Where an online store loses its buyers">
            <p className="-mt-3 mb-8 max-w-2xl text-sm leading-relaxed text-ink-soft">
              A live piece of my e-commerce funnel dashboard, built from Google’s public GA4 sample data. Hover, tap or tab through the steps.
            </p>
            <FunnelTeaser slug={funnelProject.slug} />
          </Section>
        </div>
      )}

      <Section id="about" kicker="About" title="Background">
        <div className="grid gap-10 md:grid-cols-[3fr_2fr]">
          <div className="space-y-4 text-[17px] leading-relaxed text-ink-soft">
            {profile.about.filter(Boolean).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Skills />
        </div>
      </Section>

      <PortfolioGuide watch={hero} categories={allCategories} />
    </>
  );
}
