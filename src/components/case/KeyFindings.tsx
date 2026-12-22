import type { MetricKind } from "../../types";
import { KindTag } from "../KindTag";

/** Bold the first number in a finding so the eye lands on it. */
function emphasize(text: string) {
  const m = text.match(/[~$]?\d[\d,.]*(?:%|B|K)?/);
  if (!m || m.index === undefined) return text;
  return (
    <>
      {text.slice(0, m.index)}
      <span className="highlight font-medium text-ink">{m[0]}</span>
      {text.slice(m.index + m[0].length)}
    </>
  );
}

/** Findings as large numbered statements. `kind` says how they were produced (e.g. model projection). */
export function KeyFindings({ items, kind }: { items: string[]; kind?: MetricKind }) {
  return (
    <div>
      {kind && (
        <p className="mb-5 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <KindTag kind={kind} /> These come from the model, not from observed results.
        </p>
      )}
      <ol className="grid gap-x-10 gap-y-8 md:grid-cols-2">
        {items.map((f, i) => (
          <li key={i} className={`border-t border-ink pt-4 ${i === 0 && items.length % 2 === 1 ? "md:col-span-2" : ""}`}>
            <span className="font-serif text-sm text-sage-deep tabular-nums">Finding {String(i + 1).padStart(2, "0")}</span>
            <p className={`mt-2 max-w-[60ch] leading-relaxed text-ink-soft ${i === 0 ? "font-serif text-[1.25rem] leading-snug text-ink sm:text-[1.4rem]" : "text-[16px]"}`}>{emphasize(f)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
