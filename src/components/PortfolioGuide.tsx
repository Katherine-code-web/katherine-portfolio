import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { profile } from "../lib/data";
import { Avatar } from "./Avatar";
import { scrollToSection } from "../lib/motion";

const DISMISS_KEY = "guide-dismissed";

/**
 * Small guide in the bottom-right corner, shown once the hero has scrolled away.
 * Opens a short menu (another area, background, résumé, skills, contact).
 * It covers nothing until opened, and "Hide guide" removes it for the session.
 */
export function PortfolioGuide({ watch, categories }: { watch: React.RefObject<HTMLElement | null>; categories: string[] }) {
  const [, setParams] = useSearchParams();
  const [past, setPast] = useState(false);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = watch.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (dismissed || !past) return null;

  function go(id: string) {
    setOpen(false);
    scrollToSection(id);
  }
  function area(c: string) {
    setParams(new URLSearchParams({ category: c }), { replace: true, preventScrollReset: true });
    go("projects");
  }
  function hide() {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  const item = "block w-full min-h-11 px-4 py-2.5 text-left text-sm text-ink hover:bg-paper-deep";

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div ref={panel} id="portfolio-guide" role="dialog" aria-label="Portfolio guide" className="msg-in w-72 overflow-hidden rounded-2xl border border-rule bg-white shadow-[0_12px_32px_-12px_rgba(48,43,39,0.3)]">
          <p className="border-b border-rule px-4 py-3 font-serif text-lg text-ink">Where to next?</p>
          <p className="px-4 pt-3 text-[11px] uppercase tracking-[0.1em] text-ink-faint">Explore an area</p>
          {categories.map((c) => (
            <button key={c} type="button" className={item} onClick={() => area(c)}>
              {c}
            </button>
          ))}
          <div className="mt-1 border-t border-rule py-1">
            <button type="button" className={item} onClick={() => go("chat")}>
              Ask me a question
            </button>
            <button type="button" className={item} onClick={() => go("story")}>
              My story
            </button>
            <button type="button" className={item} onClick={() => go("skills")}>
              Skills
            </button>
            {profile.links.resume && (
              <a href={profile.links.resume} target="_blank" rel="noreferrer" className={item}>
                Résumé (PDF) ↗
              </a>
            )}
            {profile.email && (
              <a href={`mailto:${profile.email}`} className={item}>
                Email me
              </a>
            )}
          </div>
          <button type="button" onClick={hide} className="w-full min-h-11 border-t border-rule px-4 text-left text-xs text-ink-faint hover:text-ink">
            Hide guide
          </button>
        </div>
      )}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="portfolio-guide"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close the portfolio guide" : "Open the portfolio guide"}
        className="avatar-in flex items-center gap-2.5 rounded-full border border-rule bg-white p-1.5 text-sm sm:pr-4 text-ink shadow-[0_8px_24px_-12px_rgba(48,43,39,0.35)] transition-colors hover:border-brown"
      >
        <span className="w-9">
          <Avatar shape="circle" />
        </span>
        <span className={open ? "pr-2.5 sm:pr-0" : "hidden sm:inline"}>{open ? "Close" : "Guide"}</span>
      </button>
    </div>
  );
}
