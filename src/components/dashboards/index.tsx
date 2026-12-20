import { lazy, Suspense } from "react";
import type { DashboardId } from "../../types";

/** Built-in dashboards, loaded only on the project page that shows them. */
const dashboards: Record<DashboardId, React.LazyExoticComponent<() => React.JSX.Element>> = {
  "ga4-funnel": lazy(() => import("./Ga4FunnelDashboard")),
};

export function Dashboard({ id }: { id: DashboardId }) {
  const Component = dashboards[id];
  if (!Component) return null;
  return (
    <Suspense fallback={<p className="mt-10 text-sm text-ink-faint">Loading dashboard…</p>}>
      <Component />
    </Suspense>
  );
}
