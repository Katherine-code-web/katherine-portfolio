import { useInView } from "../../lib/motion";

/** The method as numbered steps on a vertical line that draws in once seen. */
export function MethodologyTimeline({ steps }: { steps: string[] }) {
  const [ref, inView] = useInView<HTMLOListElement>(0.05);
  return (
    <ol ref={ref} className={`relative ${inView ? "tl-on" : ""}`}>
      <span aria-hidden className="tl-line absolute top-3 bottom-3 left-[0.9rem] w-px origin-top bg-sage-line" style={{ transform: inView ? "none" : "scaleY(0)", transition: "transform 900ms cubic-bezier(0.65,0,0.35,1)" }} />
      {steps.map((s, i) => (
        <li key={i} className="tl-stop relative flex gap-5 pb-6 last:pb-0" style={{ transitionDelay: `${150 + i * 110}ms` }}>
          <span className="relative z-10 flex size-[1.8rem] shrink-0 items-center justify-center rounded-full border border-sage-line bg-paper font-serif text-sm text-sage-deep tabular-nums">
            {i + 1}
          </span>
          <p className="pt-0.5 text-[17px] leading-relaxed text-ink-soft">{s}</p>
        </li>
      ))}
    </ol>
  );
}
