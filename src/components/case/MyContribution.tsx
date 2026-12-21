import type { Project } from "../../types";

/**
 * What Katherine did herself, kept apart from what the team did.
 * Team projects: her part on the left, the team's role on the right. Solo projects say so.
 */
export function MyContribution({ project }: { project: Project }) {
  const mine = (project.mine ?? []).filter(Boolean);
  const teamNote = project.role.split(" · ").slice(1).join(" · ");
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:gap-10">
      <div>
        <p className="font-hand text-hand text-accent">{project.team ? "my part" : "all mine"}</p>
        {mine.length > 0 ? (
          <ul className="mt-3 space-y-3">
            {mine.map((m) => (
              <li key={m} className="flex gap-3 text-[17px] leading-relaxed text-ink">
                <span aria-hidden className="mt-2.5 size-2 shrink-0 rounded-full bg-sage-deep" />
                {m}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[17px] leading-relaxed text-ink">{project.role}</p>
        )}
      </div>
      <div className="rounded-2xl border border-rule bg-white/70 p-5 text-[15px] leading-relaxed text-ink-soft">
        {project.team ? (
          <>
            <p className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">Team project</p>
            <p className="mt-2">{teamNote || "Built with a team."}</p>
            <p className="mt-2">The method below is the team's work. My part is listed on the left.</p>
          </>
        ) : (
          <>
            <p className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">Solo project</p>
            <p className="mt-2">Every step below is my own work, from the data to the finished page.</p>
          </>
        )}
      </div>
    </div>
  );
}
