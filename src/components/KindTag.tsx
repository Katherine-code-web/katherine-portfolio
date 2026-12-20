import type { MetricKind } from "../types";

export const kindLabel: Record<MetricKind, string> = {
  result: "Result",
  finding: "Analysis finding",
  projection: "Model projection",
  estimate: "Market estimate",
  scope: "Project scope",
  product: "Product",
};

/** Says what kind of number sits next to it, so an estimate never reads as a result. */
export function KindTag({ kind, className = "" }: { kind?: MetricKind; className?: string }) {
  if (!kind) return null;
  return (
    <span className={`inline-block rounded-full border border-rule bg-paper px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint ${className}`}>
      {kindLabel[kind]}
    </span>
  );
}
