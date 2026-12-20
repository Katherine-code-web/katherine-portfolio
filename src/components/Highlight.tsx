import { useInView } from "../lib/motion";

/** Yellow highlighter on a result. The stroke is drawn when it scrolls into view. */
export function Highlight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.6);
  return (
    <span ref={ref} className={`highlight highlight-draw ${inView ? "is-drawn" : ""} ${className}`}>
      {children}
    </span>
  );
}
