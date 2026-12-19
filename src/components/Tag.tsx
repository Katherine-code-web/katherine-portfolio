export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-rule px-1.5 py-px text-xs text-ink-soft">
      {children}
    </span>
  );
}
