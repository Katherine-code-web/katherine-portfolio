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

/** Filter categories in the order profile.json gives, keeping only ones a project uses. */
export const allCategories: string[] = profile.categories.filter((c) => projects.some((p) => p.categories.includes(c)));

export function formatMonth(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
