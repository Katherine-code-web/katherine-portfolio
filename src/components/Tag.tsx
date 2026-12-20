export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-rule px-2.5 py-0.5 text-xs text-ink-soft">
      {children}
    </span>
  );
}
