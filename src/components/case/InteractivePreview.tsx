import type { Project } from "../../types";
import { Ga4Preview } from "./Ga4Preview";
import { TimoriPreview } from "./TimoriPreview";
import { TowerGuardPreview } from "./TowerGuardPreview";
import { WalkthroughPreview } from "./WalkthroughPreview";

/** The project's hands-on preview, chosen by `project.preview`. Returns null when a project has none. */
export function InteractivePreview({ project }: { project: Project }) {
  switch (project.preview) {
    case "ga4-funnel":
      return <Ga4Preview />;
    case "towerguard-scenarios":
      return <TowerGuardPreview project={project} />;
    case "timori-tiers":
      return <TimoriPreview project={project} />;
    case "walkthrough":
      return project.approach.length > 0 ? <WalkthroughPreview project={project} /> : null;
    default:
      return null;
  }
}

/** A short line that tells the visitor what they can do in the preview. */
export const previewHint: Record<NonNullable<Project["preview"]>, string> = {
  "ga4-funnel": "Switch between the funnel, channels and devices. Hover or tab through the bars.",
  "towerguard-scenarios": "Pick a scenario to see what the model published for it.",
  "timori-tiers": "Pick a deal to compare its upfront cost and revenue terms.",
  walkthrough: "Step through what the product does, then try it live.",
};
