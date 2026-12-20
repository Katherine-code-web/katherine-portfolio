import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { profile, projects } from "../lib/data";
import { prefersReducedMotion } from "../lib/motion";

/**
 * Hero "query console": the visitor picks a question, the SQL types itself out,
 * and the answer comes back as rows built from profile.json and projects.json.
 */

type Cell = React.ReactNode;
interface Query {
  id: string;
  chip: string;
  sql: string;
  columns: string[];
  rows: Cell[][];
}

const linkCls = "text-cobalt underline underline-offset-2 hover:text-cobalt-deep";

function useQueries(): Query[] {
  return useMemo(() => {
    const qs: Query[] = [];
    const facts = profile.facts.filter((f) => f.label && f.value && f.label !== "Awards");
    if (facts.length)
      qs.push({
        id: "me",
        chip: "Who is she?",
        sql: "SELECT label, value\nFROM katherine;",
        columns: ["label", "value"],
        rows: facts.map((f) => [f.label, f.value]),
      });

    const live = projects.filter((p) => p.demoUrl || p.dashboard);
    if (live.length)
      qs.push({
        id: "live",
        chip: "What can I click?",
        sql: "SELECT title, demo\nFROM projects\nWHERE is_live = TRUE;",
        columns: ["title", "demo"],
        rows: live.map((p) => [
          <Link key="t" to={`/projects/${p.slug}`} className={linkCls}>
            {p.title.split(":")[0]}
          </Link>,
          p.dashboard ? (
            <Link key="d" to={`/projects/${p.slug}`} className={linkCls}>
              dashboard →
            </Link>
          ) : (
            <a key="d" href={p.demoUrl} target="_blank" rel="noreferrer" className={linkCls}>
              open ↗
            </a>
          ),
        ]),
      });

    const results = projects.filter((p) => p.featured && p.metrics[0]?.value);
    if (results.length)
      qs.push({
        id: "results",
        chip: "Best results",
        sql: "SELECT project, result\nFROM projects\nWHERE featured\nORDER BY 1;",
        columns: ["project", "result"],
        rows: results.map((p) => [
          p.title.split(":")[0],
          <span key="r">
            <span className="highlight font-semibold text-ink">{p.metrics[0].value}</span>{" "}
            <span className="text-ink-soft">{p.metrics[0].label}</span>
          </span>,
        ]),
      });

    const awards = profile.facts.find((f) => f.label === "Awards")?.value.split(" · ").filter(Boolean) ?? [];
    if (awards.length)
      qs.push({
        id: "awards",
        chip: "Awards",
        sql: "SELECT award\nFROM katherine.awards;",
        columns: ["award"],
        rows: awards.map((a) => [a]),
      });

    if (profile.skills.length)
      qs.push({
        id: "stack",
        chip: "Tool stack",
        sql: "SELECT category, tools\nFROM katherine.skills;",
        columns: ["category", "tools"],
        rows: profile.skills.map((g) => [g.category, g.items.join(", ")]),
      });
    return qs;
  }, []);
}

export function QueryConsole() {
  const queries = useQueries();
  const [active, setActive] = useState(queries[0]?.id);
  const [run, setRun] = useState(0); // bumps on every click so re-clicking replays
  const [typed, setTyped] = useState(0);
  const q = queries.find((x) => x.id === active) ?? queries[0];
  const done = q ? typed >= q.sql.length : true;

  useEffect(() => {
    if (!q) return;
    if (prefersReducedMotion()) {
      setTyped(q.sql.length);
      return;
    }
    setTyped(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= q.sql.length) window.clearInterval(id);
    }, 24);
    return () => window.clearInterval(id);
  }, [q, run]);

  if (!q) return null;

  return (
    <div className="border-2 border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)]">
      <div className="flex items-center justify-between border-b-2 border-ink px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
        <span>katherine.sql</span>
        <span>{done ? `${q.rows.length} row${q.rows.length === 1 ? "" : "s"}` : "running…"}</span>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-rule px-3 py-2.5" role="group" aria-label="Ask a question">
        {queries.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === q.id}
            onClick={() => {
              setActive(x.id);
              setRun((r) => r + 1);
            }}
            className={`rounded-sm border px-2 py-0.5 text-xs transition-colors ${
              x.id === q.id ? "border-cobalt bg-cobalt text-paper" : "border-rule text-cobalt hover:border-cobalt"
            }`}
          >
            {x.chip}
          </button>
        ))}
      </div>

      <pre className="min-h-[5.5rem] whitespace-pre-wrap px-3 pt-3 font-mono text-[13px] leading-relaxed text-ink" aria-label={q.sql}>
        <span aria-hidden>
          <span className="text-ink-faint">&gt; </span>
          {q.sql.slice(0, typed)}
          {!done && <span className="caret" />}
        </span>
      </pre>

      <div className="min-h-[9rem] px-3 pb-3" aria-live="polite">
        {done && (
          <table key={`${q.id}-${run}`} className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="rise border-b border-ink">
                {q.columns.map((c) => (
                  <th key={c} className="py-1 pr-3 font-mono text-[11px] font-normal uppercase tracking-wider text-ink-faint">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.rows.map((r, i) => (
                <tr key={i} className="rise border-b border-rule align-top" style={{ animationDelay: `${80 + i * 70}ms` }}>
                  {r.map((c, j) => (
                    <td key={j} className={`py-1.5 pr-3 ${j === 0 ? "whitespace-nowrap text-ink" : "text-ink-soft"}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
