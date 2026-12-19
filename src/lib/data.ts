import type { GithubCache, Profile, Project } from "../types";
import projectsJson from "../data/projects.json";
import profileJson from "../data/profile.json";
import githubCacheJson from "../data/github-cache.json";

export const profile = profileJson as Profile;

/** Featured first, otherwise keep the order in projects.json. */
export const projects: Project[] = [...(projectsJson as Project[])].sort(
  (a, b) => Number(!!b.featured) - Number(!!a.featured),
);

const githubCache = githubCacheJson as GithubCache;

export function getProject(slug: string | undefined): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getRepoInfo(project: Project) {
  const repo = project.links.github;
  return repo ? githubCache[repo] : undefined;
}

export function githubUrl(repo: string) {
  return githubCache[repo]?.url ?? `https://github.com/${repo}`;
}

/** Tags sorted by how many projects use them, then alphabetically. */
export const allTags: string[] = (() => {
  const counts = new Map<string, number>();
  for (const p of projects) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([t]) => t);
})();

export function formatMonth(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
