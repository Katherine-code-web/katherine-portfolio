import type { GlanceItem } from "../types";
import { profile } from "../lib/data";

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">{children}</h3>;
}

function Items({ items }: { items: GlanceItem[] }) {
  return (
    <ul className="mt-3 space-y-3">
      {items.map((x) => (
        <li key={x.title + x.place}>
          <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[15px] leading-snug">
            <span className="font-medium text-ink">{x.title}</span>
            <span className="text-[12px] tabular-nums text-ink-faint">{x.when}</span>
          </p>
          <p className="text-[13px] leading-snug text-ink-soft">{x.place}</p>
        </li>
      ))}
    </ul>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-1.5">
      {items.map((x) => (
        <li key={x} className="flex gap-2.5 text-[14px] leading-snug text-ink">
          <span aria-hidden className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-sage-deep" />
          {x}
        </li>
      ))}
    </ul>
  );
}

/**
 * The professional profile a recruiter can scan in 15–30 seconds: education, experience, expertise,
 * domains, achievements, certifications, location, résumé and contact. Everything comes from the résumé;
 * employers are described, not named.
 */
export function AtAGlance() {
  const g = profile.glance;
  if (!g) return null;
  const education = (g.education ?? []).filter((x) => x.title);
  const experience = (g.experience ?? []).filter((x) => x.title);
  const expertise = (g.expertise ?? []).filter(Boolean);
  const domains = (g.domains ?? []).filter(Boolean);
  const achievements = (g.achievements ?? []).filter(Boolean);
  const certs = (g.certifications ?? []).filter(Boolean);
  const btn =
    "group inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-200";

  return (
    <section id="glance" aria-labelledby="glance-title" className="scroll-mt-6 pt-12 sm:pt-16">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep">Professional profile</p>
            <h2 id="glance-title" className="mt-2 font-serif text-section leading-tight text-ink">
              At a glance
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.links.resume && (
              <a href={profile.links.resume} target="_blank" rel="noreferrer" className={`${btn} border-ink bg-ink text-paper hover:bg-accent-deep`}>
                Résumé (PDF) ↗
              </a>
            )}
            {profile.email && (
              <a href={`mailto:${profile.email}`} className={`${btn} border-rule bg-white text-ink hover:border-sage-deep`}>
                {profile.email}
              </a>
            )}
            {profile.links.linkedin && (
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={`${btn} border-rule bg-white text-ink hover:border-sage-deep`}>
                LinkedIn ↗
              </a>
            )}
          </div>
        </div>

        <div className="mt-7 grid gap-px overflow-hidden rounded-[24px] border border-rule bg-rule md:grid-cols-2 lg:grid-cols-[1.1fr_1.2fr_1fr]">
          <div className="space-y-7 bg-white p-5 sm:p-6">
            {education.length > 0 && (
              <div>
                <Label>Education</Label>
                <Items items={education} />
              </div>
            )}
            <div>
              <Label>Location</Label>
              <p className="mt-3 text-[15px] text-ink">{profile.location}</p>
            </div>
          </div>
          {experience.length > 0 && (
            <div className="bg-white p-5 sm:p-6">
              <Label>Experience</Label>
              <Items items={experience} />
            </div>
          )}
          <div className="space-y-7 bg-white p-5 sm:p-6 md:col-span-2 lg:col-span-1">
            {expertise.length > 0 && (
              <div>
                <Label>Core expertise</Label>
                <List items={expertise} />
              </div>
            )}
            {domains.length > 0 && (
              <div>
                <Label>Industries & domains</Label>
                <p className="mt-3 flex flex-wrap gap-1.5">
                  {domains.map((d) => (
                    <span key={d} className="rounded-full border border-sage-line bg-sage-soft/60 px-2.5 py-0.5 text-[13px] text-ink-soft">
                      {d}
                    </span>
                  ))}
                </p>
              </div>
            )}
          </div>
          {achievements.length > 0 && (
            <div className="bg-paper-deep/70 p-5 sm:p-6 md:col-span-2 lg:col-span-3">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Label>Selected achievements</Label>
                  <List items={achievements} />
                </div>
                {certs.length > 0 && (
                  <div>
                    <Label>Certifications</Label>
                    <List items={certs} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
