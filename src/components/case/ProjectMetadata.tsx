import type { Project } from "../../types";

/** At-a-glance facts: role, team or solo, when, and the main tools. */
export function ProjectMetadata({ project }: { project: Project }) {
  const role = project.role.split(" · ")[0];
  const rows = [
    { k: "Role", v: role },
    { k: "Team", v: project.team === undefined ? "" : project.team ? "Team project" : "Solo project" },
    { k: "When", v: project.period },
    { k: "Tools", v: project.tools.slice(0, 4).join(", ") },
  ].filter((r) => r.v);
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-4">
      {rows.map((r) => (
        <div key={r.k}>
          <dt className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">{r.k}</dt>
          <dd className="mt-1 leading-snug text-ink">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}
