import type { Project } from "../../types";

const parts: { key: keyof NonNullable<Project["implications"]>; label: string }[] = [
  { key: "matters", label: "Why it matters" },
  { key: "actions", label: "What a business could do" },
  { key: "tradeoffs", label: "Trade-offs to weigh" },
  { key: "measure", label: "What to measure next" },
];

/**
 * From finding to action: why it matters, what to do, the trade-offs and what to measure next.
 * Always labeled as a recommendation, so it never reads as a result that happened.
 */
export function BusinessRecommendations({ implications }: { implications: NonNullable<Project["implications"]> }) {
  const shown = parts.filter((p) => (implications[p.key] ?? []).some(Boolean));
  return (
    <div>
      <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brown/40 bg-oat/50 px-3 py-1 text-[12px] font-medium text-accent-deep">
        <span aria-hidden className="size-1.5 rounded-full bg-brown" />
        My recommendations from the analysis · not implemented or tested
      </p>
      <div className="grid gap-px overflow-hidden rounded-[20px] border border-rule bg-rule md:grid-cols-2">
        {shown.map((p, i) => (
          <div key={p.key} className={`bg-white p-5 ${i === 1 ? "md:bg-sage-soft/40" : ""}`}>
            <h3 className="font-serif text-lg text-ink">
              <span className="mr-2 font-sans text-sm text-sage-deep tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {p.label}
            </h3>
            <ul className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-ink-soft">
              {(implications[p.key] ?? []).filter(Boolean).map((x) => (
                <li key={x} className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.6rem] h-px w-2.5 shrink-0 bg-ink-faint" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
