/** What came out of the work, beside what it does not claim. */
export function ResultsAndLimitations({ results, limitations }: { results: string[]; limitations: string[] }) {
  return (
    <div className={`grid gap-8 ${results.length && limitations.length ? "md:grid-cols-2 md:gap-10" : ""}`}>
      {results.length > 0 && (
        <div>
          <p className="text-eyebrow uppercase tracking-[0.16em] text-sage-deep">Results</p>
          <ul className="mt-3 space-y-3">
            {results.map((r) => (
              <li key={r} className="flex gap-3 text-[17px] leading-relaxed text-ink">
                <span aria-hidden className="mt-1 text-sage-deep">✓</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
      {limitations.length > 0 && (
        <div className="rounded-2xl border border-rule bg-paper-deep p-5">
          <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-soft">Limitations · what this doesn’t claim</p>
          <ul className="mt-3 space-y-2.5">
            {limitations.map((l) => (
              <li key={l} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft">
                <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-ink-faint" />
                {l}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
