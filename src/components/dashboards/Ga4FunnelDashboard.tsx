import type { FunnelSegment, Ga4FunnelData } from "../../types";
import { BarList, ChartBlock, LineChart, StatTile, TableView, fmtInt, fmtPct, fmtUsd, fmtWeek } from "./charts";

// Optional at build time: the file exists only after analysis/ga4-funnel/build_dashboard_data.py has run.
const files = import.meta.glob<{ default: Ga4FunnelData }>("../../data/dashboards/ga4-funnel.json", { eager: true });
const loaded = Object.values(files)[0]?.default;

function segmentRows(segs: FunnelSegment[]) {
  return [...segs]
    .filter((s) => s.sessions > 0)
    .sort((a, b) => b.conversionRate - a.conversionRate)
    .map((s) => ({
      key: s.label,
      label: s.label,
      value: s.conversionRate,
      display: fmtPct(s.conversionRate, 2),
      tip: [
        { value: fmtPct(s.conversionRate, 2), label: "sessions converting" },
        { value: fmtInt(s.sessions), label: "sessions" },
        { value: fmtUsd(s.revenue), label: "revenue" },
      ],
    }));
}

function segmentTable(segs: FunnelSegment[]) {
  return [...segs]
    .sort((a, b) => b.sessions - a.sessions)
    .map((s) => [s.label, s.sessions.toLocaleString("en-US"), s.conversions.toLocaleString("en-US"), fmtPct(s.conversionRate, 2), fmtUsd(s.revenue)]);
}

export default function Ga4FunnelDashboard() {
  if (!loaded) return <></>;
  const data = loaded;
  const { totals, funnel, weekly, categories, source } = data;
  const avg = { value: totals.conversionRate, label: `All sessions ${fmtPct(totals.conversionRate, 2)}` };

  // Biggest step-to-step loss, computed from the data
  const drop = funnel.slice(1).reduce((worst, s) => (s.ofPrevious < worst.ofPrevious ? s : worst), funnel[1]);
  const dropFrom = funnel[funnel.indexOf(drop) - 1];

  return (
    <div className="mt-10 border-t-2 border-ink pt-6">
      <p className="font-mono text-xs uppercase tracking-wider text-ink-faint">Dashboard</p>
      <p className="mt-1 text-sm text-ink-soft">
        {fmtWeek(source.start)}, {source.start.slice(0, 4)} – {fmtWeek(source.end)}, {source.end.slice(0, 4)} · Source:{" "}
        <a href={source.url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 hover:text-accent-deep">
          {source.name}
        </a>
      </p>

      <dl className="mt-5 grid grid-cols-2 border-y border-rule sm:grid-cols-4">
        <StatTile label="Sessions" value={fmtInt(totals.sessions)} sub={`${fmtInt(totals.users)} users`} />
        <StatTile label="Session conversion rate" value={fmtPct(totals.conversionRate, 2)} sub={`${fmtInt(totals.conversions)} sessions purchased`} />
        <StatTile label="Revenue" value={fmtUsd(totals.revenue)} sub={`over ${totals.days} days`} />
        <StatTile label="Revenue per purchase" value={fmtUsd(totals.revenuePerConversion, true)} sub="per purchasing session" />
      </dl>

      <ChartBlock
        title="Where sessions drop out"
        note={
          drop && dropFrom ? (
            <>
              Share of all sessions reaching each step. The steepest loss is from <em>{dropFrom.step.toLowerCase()}</em> to{" "}
              <em>{drop.step.toLowerCase()}</em>: only {fmtPct(drop.ofPrevious)} continue.
            </>
          ) : undefined
        }
      >
        <BarList
          ariaLabel="Funnel: share of sessions reaching each step"
          rows={funnel.map((s) => ({
            key: s.step,
            label: s.step,
            value: s.ofStart,
            display: fmtPct(s.ofStart),
            tip: [
              { value: fmtInt(s.sessions), label: "sessions" },
              { value: fmtPct(s.ofStart), label: "of all sessions" },
              { value: fmtPct(s.ofPrevious), label: "of previous step" },
            ],
          }))}
        />
        <TableView
          caption="Funnel steps"
          columns={["Step", "Sessions", "% of all", "% of previous"]}
          rows={funnel.map((s) => [s.step, s.sessions.toLocaleString("en-US"), fmtPct(s.ofStart), fmtPct(s.ofPrevious)])}
        />
      </ChartBlock>

      <ChartBlock title="Sessions per week">
        <LineChart name="sessions" points={weekly.map((w) => ({ x: w.weekStart, y: w.sessions }))} format={fmtInt} />
      </ChartBlock>

      <ChartBlock title="Conversion rate per week" note="Share of sessions with a purchase. The dashed line is the rate across the whole period.">
        <LineChart
          name="sessions converting"
          points={weekly.map((w) => ({ x: w.weekStart, y: w.conversionRate }))}
          format={(v) => fmtPct(v, 2)}
          axisFormat={(v) => `${+(v * 100).toFixed(2)}%`}
          reference={avg}
        />
        <TableView
          caption="Weekly sessions and conversion"
          columns={["Week of", "Sessions", "Converting", "Rate", "Revenue"]}
          rows={weekly.map((w) => [fmtWeek(w.weekStart), w.sessions.toLocaleString("en-US"), w.conversions.toLocaleString("en-US"), fmtPct(w.conversionRate, 2), fmtUsd(w.revenue)])}
        />
      </ChartBlock>

      <ChartBlock title="Conversion rate by acquisition channel" note="Channel is the medium that first brought each user to the store (the 2020 export has no per-session source). Unattributed is traffic whose source Google removed from the sample.">
        <BarList ariaLabel="Conversion rate by first-touch channel" rows={segmentRows(data.byMedium)} reference={avg} />
        <TableView caption="By channel" columns={["Channel", "Sessions", "Converting", "Rate", "Revenue"]} rows={segmentTable(data.byMedium)} />
      </ChartBlock>

      <ChartBlock title="Conversion rate by device">
        <BarList ariaLabel="Conversion rate by device" rows={segmentRows(data.byDevice)} reference={avg} />
        <TableView caption="By device" columns={["Device", "Sessions", "Converting", "Rate", "Revenue"]} rows={segmentTable(data.byDevice)} />
      </ChartBlock>

      <ChartBlock title="Revenue by product category">
        <BarList
          ariaLabel="Revenue by product category"
          rows={categories.map((c) => ({
            key: c.label,
            label: c.label,
            value: c.revenue,
            display: fmtUsd(c.revenue),
            muted: c.label.startsWith("All other"),
            tip: [
              { value: fmtUsd(c.revenue), label: "revenue" },
              { value: fmtInt(c.units), label: "units" },
            ],
          }))}
        />
        <TableView
          caption="Revenue by category"
          columns={["Category", "Revenue", "Units"]}
          rows={categories.map((c) => [c.label, fmtUsd(c.revenue), c.units.toLocaleString("en-US")])}
        />
      </ChartBlock>

      <p className="mt-10 text-xs leading-relaxed text-ink-faint">
        Built from Google's public, obfuscated GA4 sample in BigQuery. Google masks some values on purpose, so totals are indicative:
        transaction IDs are missing in some weeks (order counts are therefore not shown) and the last week's revenue looks
        incomplete. Query and build script: <code className="font-mono">analysis/ga4-funnel/</code> in the site's GitHub repo.
      </p>
    </div>
  );
}
