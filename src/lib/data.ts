import type { Conversation, GithubCache, Profile, Project } from "../types";
import projectsJson from "../data/projects.json";
import profileJson from "../data/profile.json";
import githubCacheJson from "../data/github-cache.json";
import conversationJson from "../data/conversation.json";

export const profile = profileJson as Profile;
export const conversation = conversationJson as Conversation;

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

/** Every tag used by a project, for old ?tag= links. */
export const allTags: string[] = [...new Set(projects.flatMap((p) => p.tags))];

export function initials(name: string) {
  return name.replace(/\(.*?\)/g, "").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export function formatMonth(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
