import { useInView } from "../../lib/motion";

/** Input to output in a few labelled steps. Horizontal on wide screens, vertical on phones; steps appear in order once seen. */
export function ProcessDiagram({ steps }: { steps: string[] }) {
  const [ref, inView] = useInView<HTMLOListElement>(0.1);
  if (steps.length === 0) return null;
  return (
    <ol ref={ref} aria-label="Process" className={`flex flex-col gap-2 md:flex-row md:items-stretch md:gap-0 ${inView ? "tl-on" : ""}`}>
      {steps.map((s, i) => (
        <li key={s} className="tl-stop flex items-center md:flex-1" style={{ transitionDelay: `${i * 110}ms` }}>
          <span
            className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-[14px] leading-snug md:flex-col md:items-start md:justify-between md:gap-2 ${
              i === steps.length - 1 ? "border-sage-line bg-sage-soft text-ink" : "border-rule bg-white text-ink"
            }`}
          >
            <span className="font-serif text-sm text-sage-deep tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            {s}
          </span>
          {i < steps.length - 1 && (
            <span aria-hidden className="hidden shrink-0 px-1.5 text-ink-faint md:block">
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
