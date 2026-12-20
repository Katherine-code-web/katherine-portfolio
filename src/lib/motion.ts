import { flushSync } from "react-dom";
import { useEffect, useRef, useState } from "react";

/**
 * Motion helpers. Every animation on the site either responds to the visitor
 * or reveals data; all of it is skipped when the OS asks for reduced motion.
 */

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True once the element has scrolled into view (fires once). */
export function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/** Splits "$365.4B" into prefix "$", number 365.4, suffix "B" so it can count up. */
export function parseStat(value: string) {
  const m = value.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
  if (!m) return null;
  const raw = m[2].replace(/,/g, "");
  return { prefix: m[1], n: Number(raw), decimals: raw.includes(".") ? raw.split(".")[1].length : 0, comma: m[2].includes(","), suffix: m[3] };
}

/** Counts from 0 to the number in `value` once `start` turns true. Non-numeric values are returned as is. */
export function useCountUp(value: string, start: boolean, ms = 1100) {
  const parsed = parseStat(value);
  const [shown, setShown] = useState(parsed && !prefersReducedMotion() ? format(parsed, 0) : value);
  useEffect(() => {
    if (!start || !parsed || prefersReducedMotion()) {
      if (start) setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(p < 1 ? format(parsed, parsed.n * eased) : value);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, value]);
  return shown;
}

function format(p: NonNullable<ReturnType<typeof parseStat>>, n: number) {
  const s = n.toLocaleString("en-US", {
    minimumFractionDigits: p.decimals,
    maximumFractionDigits: p.decimals,
    useGrouping: p.comma,
  });
  return `${p.prefix}${s}${p.suffix}`;
}

/** Scrolls to a section by id, after an optional pause so a reply can be read first. */
export function scrollToSection(id: string, delay = 0) {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }, delay);
}

/**
 * Runs a state change inside a view transition where the browser supports it, so elements with a
 * view-transition-name (project cards) glide to their new places. Otherwise, or with reduced motion, it just runs.
 */
export function withViewTransition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}
