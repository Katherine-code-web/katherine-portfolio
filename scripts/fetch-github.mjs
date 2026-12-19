#!/usr/bin/env node
/**
 * Runs before `npm run build` (prebuild). Reads links.github ("owner/repo")
 * from src/data/projects.json, fetches repo info from the GitHub REST API and
 * writes src/data/github-cache.json.
 *
 * - Set GITHUB_TOKEN to raise the rate limit (60/h unauthenticated → 5000/h).
 * - Never fails the build: if a repo can't be fetched, the previous cached
 *   entry is kept (or the repo is simply left out).
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectsPath = path.join(root, "src/data/projects.json");
const cachePath = path.join(root, "src/data/github-cache.json");

const REPO_RE = /^[\w.-]+\/[\w.-]+$/;
const TIMEOUT_MS = 10_000;

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function fetchRepo(repo, token) {
  const res = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "portfolio-build",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = await res.json();
  return {
    url: d.html_url,
    description: d.description,
    stars: d.stargazers_count,
    forks: d.forks_count,
    language: d.language,
    topics: d.topics ?? [],
    pushedAt: d.pushed_at,
    fetchedAt: new Date().toISOString(),
  };
}

async function main() {
  const projects = await readJson(projectsPath, []);
  const oldCache = await readJson(cachePath, {});
  const token = process.env.GITHUB_TOKEN;

  const repos = [
    ...new Set(projects.map((p) => p.links?.github?.trim()).filter(Boolean)),
  ];
  const valid = repos.filter((r) => REPO_RE.test(r));
  for (const r of repos.filter((r) => !REPO_RE.test(r))) {
    console.warn(`[github] skip "${r}": expected "owner/repo"`);
  }

  const results = await Promise.allSettled(valid.map((repo) => fetchRepo(repo, token)));

  const cache = {};
  let ok = 0;
  results.forEach((r, i) => {
    const repo = valid[i];
    if (r.status === "fulfilled") {
      cache[repo] = r.value;
      ok++;
    } else if (oldCache[repo]) {
      cache[repo] = oldCache[repo];
      console.warn(`[github] ${repo}: ${r.reason.message} (kept previous cache)`);
    } else {
      console.warn(`[github] ${repo}: ${r.reason.message} (no data)`);
    }
  });

  await writeFile(cachePath, JSON.stringify(cache, null, 2) + "\n");
  console.log(
    `[github] fetched ${ok}/${valid.length} repos → ${path.relative(root, cachePath)}`,
  );
}

main().catch((err) => {
  // Don't block deploys because of GitHub.
  console.warn(`[github] skipped: ${err.message}`);
});
