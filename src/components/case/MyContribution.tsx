import type { Project } from "../../types";

function Block({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-rule bg-white p-5 ${className}`}>
      <h3 className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">{label}</h3>
      <div className="mt-3 text-[15px] leading-relaxed text-ink">{children}</div>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((x) => (
        <li key={x} className="flex gap-2.5">
          <span aria-hidden className="mt-[0.6rem] size-1.5 shrink-0 rounded-full bg-sage-deep" />
          {x}
        </li>
      ))}
    </ul>
  );
}

function Methods({ methods }: { methods: string[] }) {
  return (
    <Block label="Tools & methods I used">
      <p className="flex flex-wrap gap-1.5">
        {methods.map((m) => (
          <span key={m} className="rounded-full border border-rule bg-paper px-2.5 py-0.5 text-[13px] text-ink-soft">
            {m}
          </span>
        ))}
      </p>
    </Block>
  );
}

/** For team projects: where each kind of claim lives on the page, so nothing of the team's reads as hers. */
function ReadingKey({ project }: { project: Project }) {
  const rows = [
    { k: "Individual contribution", v: "This section" },
    { k: "Team methodology", v: "How did we approach it?" },
    project.achievement && { k: "Team achievement", v: project.achievement.title },
    project.findingsKind === "projection" && { k: "Model projections", v: "What did the model find?" },
    { k: "Outcomes", v: "What was the outcome?" },
  ].filter(Boolean) as { k: string; v: string }[];
  return (
    <dl className="grid gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-[auto_1fr]">
      {rows.map((r) => (
        <div key={r.k} className="contents">
          <dt className="text-ink-faint">{r.k}</dt>
          <dd className="text-ink">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * What Katherine did herself: responsibilities, deliverables, tools and methods, the challenge,
 * decisions with their reasons, and how it served the goal. Kept apart from the team's work.
 * Only parts with content show.
 */
export function MyContribution({ project }: { project: Project }) {
  const mine = (project.mine ?? []).filter(Boolean);
  const w = project.myWork ?? {};
  const deliverables = (w.deliverables ?? []).filter(Boolean);
  const methods = (w.methods ?? []).filter(Boolean);
  const challenges = (w.challenges ?? []).filter(Boolean);
  const decisions = (w.decisions ?? []).filter((d) => d.what);
  const teamNote = project.role.split(" · ").slice(1).join(" · ");

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-sage-line bg-sage-soft/60 p-5">
            <p className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">{project.team ? "My responsibility" : "Everything here is mine"}</p>
            <div className="mt-3 text-[17px] leading-relaxed text-ink">{mine.length > 0 ? <Bullets items={mine} /> : <p>{project.role}</p>}</div>
          </div>
          {/* With no deliverables list, tools sit under the responsibility instead of half a row on their own. */}
          {deliverables.length === 0 && methods.length > 0 && <Methods methods={methods} />}
        </div>
        <div className="rounded-2xl border border-rule bg-white/70 p-5 text-[14px] leading-relaxed text-ink-soft">
          {project.team ? (
            <>
              <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">Team project</p>
              <p className="mt-2">{teamNote || "Built with a team."}</p>
              <div className="mt-4">
                <ReadingKey project={project} />
              </div>
            </>
          ) : (
            <>
              <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">Solo project</p>
              <p className="mt-2">I did every step, from the data to the finished page.</p>
            </>
          )}
        </div>
      </div>

      {deliverables.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Block label="What I delivered">
            <Bullets items={deliverables} />
          </Block>
          {methods.length > 0 && <Methods methods={methods} />}
        </div>
      )}

      {(challenges.length > 0 || decisions.length > 0) && (
        <div className="grid gap-4 md:grid-cols-[1fr_1.6fr]">
          {challenges.length > 0 && (
            <Block label="The challenge I faced">
              <Bullets items={challenges} />
            </Block>
          )}
          {decisions.length > 0 && (
            <Block label="Decisions I made, and why" className={challenges.length ? "" : "md:col-span-2"}>
              <ol className="space-y-3">
                {decisions.map((d) => (
                  <li key={d.what}>
                    <p className="font-medium">{d.what}</p>
                    <p className="text-[14px] text-ink-soft">{d.why}</p>
                  </li>
                ))}
              </ol>
            </Block>
          )}
        </div>
      )}

      {w.supports && (
        <p className="max-w-[68ch] border-l-2 border-sage-deep pl-4 text-[15px] leading-relaxed text-ink-soft">
          <span className="font-medium text-ink">How it served the goal: </span>
          {w.supports}
        </p>
      )}
    </div>
  );
}
