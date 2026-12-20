/**
 * Small chart kit for built-in dashboards. Plain HTML/SVG, no chart library.
 * Rules: one series per chart in accent, hairline solid grid, 2px lines, bars <= 16px
 * with a 4px rounded data end, selective direct labels, hover + keyboard tooltips,
 * and a table view under every chart so no value depends on hovering.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* ---------- formatting ---------- */

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function fmtInt(n: number) {
  return Math.abs(n) < 10_000 ? Math.round(n).toLocaleString("en-US") : compact.format(n);
}
export function fmtUsd(n: number, cents = false) {
  if (Math.abs(n) >= 10_000) return `$${compact.format(n)}`;
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`;
}
export function fmtPct(r: number, digits = 1) {
  return `${(r * 100).toFixed(digits)}%`;
}
export function fmtWeek(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/* ---------- layout pieces ---------- */

export function ChartBlock({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h3 className="font-serif text-lg text-ink">{title}</h3>
      {note && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col border-b border-rule py-3 pr-4 sm:border-b-0">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="mt-auto pt-1">
        <span className="highlight text-2xl font-semibold text-ink">{value}</span>
        {sub && <span className="mt-1 block text-xs text-ink-faint">{sub}</span>}
      </dd>
    </div>
  );
}

/** Table twin of a chart. Collapsed by default; every number on the chart is here. */
export function TableView({ caption, columns, rows }: { caption: string; columns: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-xs text-accent underline underline-offset-2 hover:text-accent-deep">Show table</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-ink">
              {columns.map((c, i) => (
                <th key={c} scope="col" className={`py-1.5 pr-3 font-mono text-xs font-normal uppercase tracking-wider text-ink-faint ${i > 0 ? "text-right" : ""}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-rule">
                {r.map((cell, j) => (
                  <td key={j} className={`py-1.5 pr-3 ${j > 0 ? "text-right tabular-nums" : "text-ink"} text-ink-soft`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/* ---------- tooltip ---------- */

export interface TipLine {
  value: string;
  label: string;
}
interface TipState {
  x: number;
  y: number;
  title: string;
  lines: TipLine[];
}

function Tooltip({ tip }: { tip: TipState | null }) {
  if (!tip) return null;
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 min-w-36 -translate-x-1/2 -translate-y-full rounded-sm border border-rule bg-paper px-3 py-2 text-xs shadow-sm"
      style={{ left: tip.x, top: tip.y - 10 }}
    >
      <p className="text-ink-faint">{tip.title}</p>
      {tip.lines.map((l) => (
        <p key={l.label} className="mt-0.5 flex items-baseline gap-2 whitespace-nowrap">
          <span className="font-semibold text-ink tabular-nums">{l.value}</span>
          <span className="text-ink-faint">{l.label}</span>
        </p>
      ))}
    </div>
  );
}

/* ---------- horizontal bars ---------- */

export interface BarRow {
  key: string;
  label: string;
  /** Bar length. */
  value: number;
  /** The single number printed at the bar tip. */
  display: string;
  tip: TipLine[];
  /** Context row (e.g. "All other"): drawn in neutral gray. */
  muted?: boolean;
}

const LABEL_W = "8.5rem"; // row label column
const TIP_W = "4.5rem"; // room after the bar for its value

/** Ranked horizontal bars with one optional dashed reference line (e.g. the overall average). */
export function BarList({ rows, reference, ariaLabel }: { rows: BarRow[]; reference?: { value: number; label: string }; ariaLabel: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<TipState | null>(null);
  const max = Math.max(...rows.map((r) => r.value), reference?.value ?? 0) || 1;
  const pos = (v: number) => `calc(${LABEL_W} + (100% - ${LABEL_W} - ${TIP_W}) * ${v / max})`;

  function show(row: BarRow, el: HTMLElement, clientX?: number) {
    const b = box.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setTip({ x: (clientX ?? r.left + r.width / 2) - b.left, y: r.top - b.top, title: row.label, lines: row.tip });
  }

  return (
    <div ref={box} className="relative" role="list" aria-label={ariaLabel}>
      {reference && (
        <div className="pointer-events-none absolute inset-y-0" style={{ left: pos(reference.value) }} aria-hidden>
          <div className="h-full border-l-[1.5px] border-dashed border-ink-soft" />
          <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap text-xs text-ink-soft">{reference.label}</span>
        </div>
      )}
      <div className={reference ? "pt-6" : ""}>
        {rows.map((row) => (
          <div
            key={row.key}
            role="listitem"
            tabIndex={0}
            aria-label={`${row.label}: ${row.tip.map((t) => `${t.value} ${t.label}`).join(", ")}`}
            onPointerMove={(e) => show(row, e.currentTarget, e.clientX)}
            onPointerLeave={() => setTip(null)}
            onFocus={(e) => show(row, e.currentTarget)}
            onBlur={() => setTip(null)}
            className="group grid items-center py-1 outline-none focus-visible:bg-paper-deep"
            style={{ gridTemplateColumns: `${LABEL_W} 1fr` }}
          >
            <span className="truncate pr-3 text-sm text-ink-soft" title={row.label}>
              {row.label}
            </span>
            <span className="flex items-center gap-2">
              <span
                className={`h-4 rounded-r-[4px] group-hover:opacity-80 ${row.muted ? "bg-context" : "bg-accent"}`}
                style={{ width: `calc((100% - ${TIP_W}) * ${row.value / max})`, minWidth: row.value > 0 ? 2 : 0 }}
              />
              <span className="relative z-[1] bg-paper px-0.5 text-xs font-medium text-ink tabular-nums group-focus-visible:bg-paper-deep">{row.display}</span>
            </span>
          </div>
        ))}
      </div>
      <Tooltip tip={tip} />
    </div>
  );
}

/* ---------- line chart ---------- */

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    setW(ref.current.clientWidth);
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export interface LinePoint {
  x: string; // ISO date
  y: number;
}

/**
 * Single-series weekly line. Crosshair snaps to the nearest week; arrow keys move it.
 * Direct label on the peak only; optional dashed reference line (name + number).
 */
export function LineChart({
  points,
  format,
  axisFormat = format,
  name,
  reference,
}: {
  points: LinePoint[];
  format: (v: number) => string;
  axisFormat?: (v: number) => string;
  name: string;
  reference?: { value: number; label: string };
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const H = 190;
  const m = { top: 22, right: 16, bottom: 26, left: 44 };
  const iw = Math.max(0, width - m.left - m.right);
  const ih = H - m.top - m.bottom;
  const yMax = niceMax(Math.max(...points.map((p) => p.y), reference?.value ?? 0) * 1.05);
  const x = (i: number) => m.left + (points.length > 1 ? (i / (points.length - 1)) * iw : iw / 2);
  const y = (v: number) => m.top + ih - (v / yMax) * ih;
  const ticks = [0, yMax / 2, yMax];
  const peak = points.reduce((best, p, i) => (p.y > points[best].y ? i : best), 0);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join("");

  // first week of each month gets an x label
  const monthTicks = points
    .map((p, i) => ({ i, d: new Date(`${p.x}T00:00:00`) }))
    .filter(({ d }, k, arr) => k === 0 || d.getMonth() !== arr[k - 1].d.getMonth());

  function nearest(clientX: number, el: SVGSVGElement) {
    const left = el.getBoundingClientRect().left;
    const t = (clientX - left - m.left) / (iw || 1);
    return Math.min(points.length - 1, Math.max(0, Math.round(t * (points.length - 1))));
  }

  useEffect(() => setActive(null), [width]);
  const a = active !== null ? points[active] : null;

  return (
    <div ref={ref} className="relative">
      {reference && (
        <p className="mb-1 flex items-center justify-end gap-2 text-xs text-ink-soft" aria-hidden>
          <svg width="22" height="4"><line x1="0" x2="22" y1="2" y2="2" stroke="var(--color-ink-soft)" strokeWidth={1.5} strokeDasharray="6 4" /></svg>
          {reference.label}
        </p>
      )}
      {width > 0 && (
        <svg
          width={width}
          height={H}
          role="img"
          tabIndex={0}
          aria-label={`${name}, weekly, ${fmtWeek(points[0].x)} to ${fmtWeek(points[points.length - 1].x)}. Peak ${format(points[peak].y)} in the week of ${fmtWeek(points[peak].x)}. Use left and right arrow keys to read each week.`}
          className="touch-pan-y outline-none focus-visible:outline-2 focus-visible:outline-accent"
          onPointerMove={(e) => setActive(nearest(e.clientX, e.currentTarget))}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const d = e.key === "ArrowRight" ? 1 : -1;
            setActive((i) => Math.min(points.length - 1, Math.max(0, (i ?? (d > 0 ? -1 : points.length)) + d)));
          }}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.left} x2={m.left + iw} y1={y(t)} y2={y(t)} stroke="var(--color-grid)" strokeWidth={1} />
              <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-faint text-[11px] tabular-nums">
                {axisFormat(t)}
              </text>
            </g>
          ))}
          {monthTicks.map(({ i, d }) => (
            <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : "middle"} className="fill-ink-faint text-[11px]">
              {d.toLocaleDateString("en-US", { month: "short", year: i === 0 || d.getMonth() === 0 ? "numeric" : undefined })}
            </text>
          ))}

          {reference && (
            <g>
              <line x1={m.left} x2={m.left + iw} y1={y(reference.value)} y2={y(reference.value)} stroke="var(--color-ink-soft)" strokeWidth={1.5} strokeDasharray="6 4" />
            </g>
          )}

          <path d={path} fill="none" stroke="var(--color-accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {/* direct label: peak only */}
          <circle cx={x(peak)} cy={y(points[peak].y)} r={4} fill="var(--color-accent)" stroke="var(--color-paper)" strokeWidth={2} />
          <text x={x(peak)} y={y(points[peak].y) - 9} textAnchor={peak > points.length * 0.8 ? "end" : "middle"} className="fill-ink text-[11px] font-semibold" stroke="var(--color-paper)" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">
            {format(points[peak].y)}
          </text>

          {a && active !== null && (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={m.top} y2={m.top + ih} stroke="var(--color-ink-faint)" strokeWidth={1} />
              <circle cx={x(active)} cy={y(a.y)} r={4.5} fill="var(--color-accent)" stroke="var(--color-paper)" strokeWidth={2} />
            </g>
          )}
          <rect x={m.left} y={m.top} width={iw} height={ih} fill="transparent" />
        </svg>
      )}
      {a && active !== null && (
        <Tooltip tip={{ x: Math.min(Math.max(x(active), 70), width - 70), y: y(a.y), title: `Week of ${fmtWeek(a.x)}`, lines: [{ value: format(a.y), label: name }] }} />
      )}
    </div>
  );
}
