import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { CareerTimeline } from "../components/CareerTimeline";
import { AtAGlance } from "../components/AtAGlance";
import { GetToKnowMe } from "../components/GetToKnowMe";
import { FunnelTeaser } from "../components/FunnelTeaser";
import { Hero } from "../components/Hero";
import { Container } from "../components/Layout";
import { PortfolioGuide } from "../components/PortfolioGuide";
import { ProjectGrid } from "../components/ProjectGrid";
import { allCategories, allTags, profile, projects } from "../lib/data";
import { rememberHomeSearch } from "../lib/nav";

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
  const [recommended, setRecommended] = useState<string | null>(null);

  const { search } = useLocation();

  useEffect(() => {
    document.title = [profile.name, profile.title].filter(Boolean).join(" · ");
  }, []);

  // Case studies link back to the homepage with the same filter.
  useEffect(() => rememberHomeSearch(search), [search]);

  const funnelProject = projects.find((p) => p.dashboard === "ga4-funnel");
  const timeline = (profile.timeline ?? []).filter((s) => s.title);

  return (
    <>
      <Hero heroRef={hero} />

      <AtAGlance />

      <GetToKnowMe onRecommend={setRecommended} />

      <Section id="projects" kicker="Selected work" title="Projects">
        <ProjectGrid projects={projects} categories={allCategories} tags={allTags} recommended={recommended} />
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

      <Section id="about" kicker="About" title="How I got here">
        {timeline.length > 0 && (
          <div id="story" className="scroll-mt-6">
            <CareerTimeline stops={timeline} />
          </div>
        )}
        <div className="mt-14 grid gap-10 md:grid-cols-[3fr_2fr]">
          <div className="space-y-4 text-[17px] leading-relaxed text-ink-soft">
            {profile.about.filter(Boolean).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Skills />
        </div>
      </Section>

      <PortfolioGuide />
    </>
  );
}
