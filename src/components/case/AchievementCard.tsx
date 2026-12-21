import type { Project } from "../../types";

/** A recognition the project earned, shown before anything else so it is not missed. Team awards are labeled as such. */
export function AchievementCard({ achievement }: { achievement: NonNullable<Project["achievement"]> }) {
  return (
    <aside aria-label="Award" className="flex items-center gap-4 rounded-2xl border border-sage-line bg-sage-soft px-5 py-4">
      <svg viewBox="0 0 32 32" aria-hidden className="size-9 shrink-0 text-sage-deep">
        <circle cx="16" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M11 18.5 9 29l7-3.5 7 3.5-2-10.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="m16 8 1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3Z" fill="currentColor" />
      </svg>
      <div className="min-w-0">
        <p className="font-serif text-xl leading-snug text-ink">{achievement.title}</p>
        <p className="text-sm text-ink-soft">
          {achievement.event}
          {achievement.note && <span className="ml-2 inline-block rounded-full border border-sage-line bg-white/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-sage-deep">{achievement.note}</span>}
        </p>
      </div>
    </aside>
  );
}
