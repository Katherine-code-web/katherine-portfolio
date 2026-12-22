import { useEffect, useState } from "react";

export interface CaseSection {
  id: string;
  title: string;
}

/** Which section is currently being read: the last one whose top has passed a line near the top of the screen. */
function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const onScroll = () => {
      let cur = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.3) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids]);
  return active;
}

/** Desktop: a compact table of contents that stays beside the story and marks the section being read. */
export function CaseToc({ sections }: { sections: CaseSection[] }) {
  const active = useActive(sections.map((s) => s.id));
  return (
    <nav aria-label="On this page" className="sticky top-8 hidden max-h-[calc(100vh-4rem)] overflow-y-auto lg:block">
      <p className="text-eyebrow uppercase tracking-[0.16em] text-ink-faint">On this page</p>
      <ol className="mt-3 border-l border-rule">
        {sections.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={on ? "location" : undefined}
                className={`-ml-px block border-l-2 py-1.5 pl-3.5 text-[13px] leading-snug transition-colors duration-200 ${
                  on ? "border-sage-deep font-medium text-ink" : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {s.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Phones and tablets: the same list, folded into one line until opened. Closes after a pick. */
export function CaseNavMobile({ sections }: { sections: CaseSection[] }) {
  const active = useActive(sections.map((s) => s.id));
  const [open, setOpen] = useState(false);
  const current = sections.find((s) => s.id === active);
  return (
    <nav aria-label="On this page" className="sticky top-0 z-20 -mx-5 mt-10 border-y border-rule bg-paper/95 px-5 backdrop-blur-[2px] sm:-mx-8 sm:px-8 lg:hidden">
      <button type="button" aria-expanded={open} onClick={() => setOpen((x) => !x)} className="flex min-h-12 w-full items-center justify-between gap-3 text-left text-sm">
        <span className="min-w-0 truncate">
          <span className="text-ink-faint">On this page · </span>
          <span className="font-medium text-ink">{current?.title}</span>
        </span>
        <span aria-hidden className={`text-ink-soft transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>
      {open && (
        <ol className="fade pb-3">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center border-t border-rule text-sm ${s.id === active ? "font-medium text-ink" : "text-ink-soft"}`}
              >
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}
