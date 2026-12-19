# Portfolio

Vite + React + TypeScript + Tailwind CSS v4 + React Router.

## Content

All content lives in two files (schema: `src/types.ts`):

- `src/data/profile.json`: name, tagline, facts, about, skills, links
- `src/data/projects.json`: one object per project; `slug` becomes `/projects/:slug`.
  `demoUrl` is the live demo or published dashboard; set `embed: true` to show it inline
  on the detail page (only for sites that allow framing, e.g. Tableau Public, Looker Studio).

Empty strings hide a field. Design rules are in `CLAUDE.md`.

`src/data/github-cache.json` is **generated**. `scripts/fetch-github.mjs` runs on
`prebuild` and fetches stars/forks/language/last push for every `links.github`
(`"owner/repo"`). If GitHub is unreachable, the previous cache is kept and the build continues.

Images (covers, résumé) go in `public/`, e.g. `public/resume.pdf` → `"/resume.pdf"`.

## Commands

```bash
npm install
npm run dev           # http://localhost:5173
npm run fetch:github  # refresh github-cache.json manually
npm run build         # prebuild (GitHub fetch) → typecheck → dist/
npm run preview       # serve dist/ locally
```

Optional: `GITHUB_TOKEN=... npm run build` raises the GitHub API rate limit.

## Deploy (Vercel)

Push to GitHub → import the repo on vercel.com → Deploy (settings are read from
`vercel.json`; the SPA rewrite makes deep links like `/projects/foo` work).
Optionally add `GITHUB_TOKEN` under Project → Settings → Environment Variables.
