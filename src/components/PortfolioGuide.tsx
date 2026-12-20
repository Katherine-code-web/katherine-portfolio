import { useEffect, useRef, useState } from "react";
import { profile } from "../lib/data";
import { scrollToSection } from "../lib/motion";
import { Avatar } from "./Avatar";

const DISMISS_KEY = "guide-dismissed";
// Sections with their own calls to action: the guide stays out of the way while any of them is on screen.
const QUIET = ["top", "chat", "contact"];

/**
 * A small guide in the bottom-right corner: Katherine's face, closed until the visitor clicks it.
 * Opens a compact popover (continue the chat, projects, résumé, connect). Closes on outside click or Escape,
 * returning focus to the button. It never opens by itself, and it hides while the hero, the chat or the
 * contact footer is on screen, so it can't cover their buttons. "Hide guide" removes it for the session.
 */
export function PortfolioGuide() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const onScreen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target.id) : onScreen.delete(e.target.id)));
        setVisible(onScreen.size === 0);
      },
      { threshold: 0, rootMargin: "0px 0px -80px 0px" },
    );
    QUIET.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) setOpen(false);
  }, [visible]);

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLElement>("[role=menu] a, [role=menu] button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (dismissed || !visible) return null;

  function go(id: string) {
    setOpen(false);
    scrollToSection(id);
  }
  function hide() {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  const item = "group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-[14px] text-ink hover:bg-paper-deep focus-visible:bg-paper-deep";
  const arrow = <span aria-hidden className="text-accent transition-transform duration-200 group-hover:translate-x-0.5">→</span>;

  return (
    <div ref={root} className="fixed right-3 bottom-3 z-40 flex flex-col items-end gap-2 sm:right-6 sm:bottom-6">
      {open && (
        <div id="portfolio-guide" className="pop-in w-[min(16rem,calc(100vw-1.5rem))] rounded-2xl border border-rule bg-white p-2 shadow-[0_12px_32px_-14px_rgba(48,43,39,0.35)]">
          <p className="px-3 pt-1.5 pb-1 font-hand text-xl text-accent">Where to next?</p>
          <div role="menu" aria-label="Portfolio guide">
            <button type="button" role="menuitem" className={item} onClick={() => go("chat")}>
              Continue our coffee chat {arrow}
            </button>
            <button type="button" role="menuitem" className={item} onClick={() => go("projects")}>
              Explore my projects {arrow}
            </button>
            {profile.links.resume && (
              <a role="menuitem" href={profile.links.resume} target="_blank" rel="noreferrer" className={item} onClick={() => setOpen(false)}>
                View my résumé <span aria-hidden className="text-accent">↗</span>
              </a>
            )}
            <button type="button" role="menuitem" className={item} onClick={() => go("contact")}>
              Let's connect {arrow}
            </button>
          </div>
          <button type="button" onClick={hide} className="mt-1 min-h-9 w-full rounded-xl px-3 text-left text-xs text-ink-faint hover:text-ink">
            Hide guide
          </button>
        </div>
      )}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? "portfolio-guide" : undefined}
        aria-label={open ? "Close the portfolio guide" : "Open the portfolio guide"}
        onClick={() => setOpen((o) => !o)}
        className="avatar-in flex items-center gap-2.5 rounded-full border border-rule bg-white p-1 text-sm text-ink shadow-[0_8px_24px_-12px_rgba(48,43,39,0.35)] transition-colors duration-200 hover:border-brown sm:pr-4"
      >
        <span className="w-10">
          <Avatar shape="circle" />
        </span>
        <span className={open ? "pr-3 sm:pr-0" : "hidden sm:inline"}>{open ? "Close" : "Guide"}</span>
      </button>
    </div>
  );
}
