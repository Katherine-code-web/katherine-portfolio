import { Fragment, useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import { FunnelTeaser } from "../components/FunnelTeaser";
import { GlanceGrid } from "../components/GlanceGrid";
import { IntroConversation } from "../components/IntroConversation";
import { Container } from "../components/Layout";
import { PortfolioGuide } from "../components/PortfolioGuide";
import { ProjectGrid } from "../components/ProjectGrid";
import { allCategories, allTags, profile, projects } from "../lib/data";

const link = "text-accent hover:text-accent-deep";

function Section({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 py-14 sm:py-16">
      <Container>
        {kicker && <p className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep">{kicker}</p>}
        <h2 className="mt-3 mb-8 font-serif text-section text-ink">{title}</h2>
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
  const greeting = profile.greeting || profile.name;
  // Two lines: everything before the last word, then the last word ("Hi, I'm" / "Katherine.").
  const cut = greeting.lastIndexOf(" ");
  const greetingLines = cut > 0 ? [greeting.slice(0, cut), greeting.slice(cut + 1)] : [greeting];
  const roles = (profile.roles ?? []).filter(Boolean);

  return (
    <>
      <section id="top" ref={hero} className="scroll-mt-6 border-b border-rule">
        <Container className="grid grid-cols-1 gap-12 py-10 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
          <div className="flex flex-col">
            {kicker && <p className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep">{kicker}</p>}
            <h1 className="mt-5 font-serif text-hero text-ink" aria-label={greeting}>
              {greetingLines.map((line, i) => (
                <span key={i} className="reveal-line" aria-hidden>
                  <span style={{ animationDelay: `${i * 120}ms` }}>{line}</span>
                </span>
              ))}
            </h1>
            {profile.motto && <p className="mt-5 font-accent text-tagline text-accent italic">{profile.motto}</p>}
            {roles.length > 0 && (
              <p className="mt-6 text-xs leading-loose tracking-[0.16em] text-ink uppercase">
                {roles.map((r, i) => (
                  <Fragment key={r}>
                    {i > 0 && " "}
                    <span className="whitespace-nowrap">
                      {i > 0 && <span className="mr-2 text-brown">/</span>}
                      {r.replace(/\.$/, "")}
                    </span>
                  </Fragment>
                ))}
              </p>
            )}
            {profile.tagline && <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">{profile.tagline}</p>}
            <p className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <a href="#projects" className={`nav-link font-medium ${link}`}>
                Projects ↓
              </a>
              {profile.links.resume && (
                <a href={profile.links.resume} target="_blank" rel="noreferrer" className={`nav-link ${link}`}>
                  Résumé
                </a>
              )}
              {profile.email && (
                <a href={`mailto:${profile.email}`} className={`nav-link ${link}`}>
                  Email
                </a>
              )}
              {profile.links.linkedin && (
                <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={`nav-link ${link}`}>
                  LinkedIn
                </a>
              )}
            </p>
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
