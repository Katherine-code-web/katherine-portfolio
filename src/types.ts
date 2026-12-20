/**
 * Data contracts. src/data/projects.json and src/data/profile.json are the
 * only sources of content; github-cache.json is generated at build time.
 */

export interface Metric {
  /** Headline number, e.g. "+18%" or "$1.2M" */
  value: string;
  /** What the number measures, e.g. "conversion lift" */
  label: string;
}

export interface ProjectLinks {
  /** GitHub repo as "owner/repo". Stats are fetched into github-cache.json. */
  github?: string;
  /** Write-up, slide deck or PDF report */
  report?: string;
}

export interface Project {
  /** URL id: /projects/:slug. Lowercase, hyphenated, unique. */
  slug: string;
  title: string;
  /** One sentence shown on the card. */
  summary: string;
  /** Filterable tags, e.g. "A/B Testing", "SQL", "Marketing Mix". */
  tags: string[];
  /** Filter buckets on the homepage; names must match profile.categories. A project can be in several. */
  categories: string[];
  /** e.g. "2025" or "Jan–Apr 2025" */
  period: string;
  /** e.g. "Solo project", "Data Analyst Intern @ Company" */
  role: string;
  /** Key results, shown as stat tiles. 2–4 recommended. */
  metrics: Metric[];
  /** Business question / context. */
  problem: string;
  /** Steps you took, one bullet each. */
  approach: string[];
  /** Outcomes and recommendations, one bullet each. */
  impact: string[];
  /** Tools & languages, e.g. "Python", "BigQuery", "Tableau". */
  tools: string[];
  links: ProjectLinks;
  /** Live demo or published dashboard URL (Tableau Public, Looker Studio, a deployed app…). Empty hides it. */
  demoUrl?: string;
  /** true: show demoUrl inline on the detail page in an iframe (only for sites that allow framing). */
  embed?: boolean;
  /** Id of a dashboard built into the site, drawn on the detail page. See src/components/dashboards/. */
  dashboard?: DashboardId;
  /** What the analysis found, one bullet each. Empty hides the section. */
  findings?: string[];
  /** What you'd carry into the next project, one bullet each. Empty hides the section. */
  takeaways?: string[];
  /** Optional cover image path under /public, e.g. "/covers/churn.png" */
  cover?: string;
  /** Featured projects are sorted first. */
  featured?: boolean;
}

export interface SkillGroup {
  category: string;
  items: string[];
  /** Project categories this group matters for; used to rank skills when a filter is on. */
  categories?: string[];
}

/** A tile in the "at a glance" grid, e.g. Education or Awards. */
export interface GlanceTile {
  title: string;
  items: string[];
}

export interface HighlightStat {
  /** Headline number; numeric part counts up, e.g. "$365.4B", "360,129". */
  value: string;
  label: string;
  /** Optional link: "/projects/slug" or "#section". */
  href?: string;
}

export interface Profile {
  name: string;
  /** e.g. "Data & Marketing Analyst" */
  title: string;
  /** One or two sentences in the hero. */
  tagline: string;
  /** Hero heading, e.g. "Hi, I'm Katherine." Split into two lines at the last space. */
  greeting?: string;
  /** Italic brand line under the heading. */
  motto?: string;
  /** Short positioning phrases, shown as one line. */
  roles?: string[];
  location: string;
  email: string;
  /** Portrait under /public, e.g. "/avatar.jpg". Empty shows a monogram. */
  avatar?: string;
  /** Tiles beside the results in the "at a glance" grid. */
  glance: GlanceTile[];
  /** Headline numbers in the hero strip. 3–4 recommended. */
  highlights?: HighlightStat[];
  /** Short paragraphs for the About section. */
  about: string[];
  links: {
    github?: string;
    linkedin?: string;
    resume?: string;
  };
  skills: SkillGroup[];
  /** Project filter buckets, in display order. */
  categories: string[];
}

/** Shape written by scripts/fetch-github.mjs, keyed by "owner/repo". */
export interface GithubRepoInfo {
  url: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  pushedAt: string;
  fetchedAt: string;
}

export type GithubCache = Record<string, GithubRepoInfo>;

/* ---------- Built-in dashboards ---------- */

export type DashboardId = "ga4-funnel";

export interface FunnelSegment {
  label: string;
  users: number;
  sessions: number;
  /** Sessions with at least one purchase. */
  conversions: number;
  orders: number;
  revenue: number;
  conversionRate: number;
}

/** Shape written by analysis/ga4-funnel/build_dashboard_data.py. */
export interface Ga4FunnelData {
  source: { name: string; url: string; start: string; end: string; generatedAt: string };
  totals: {
    users: number;
    sessions: number;
    conversions: number;
    orders: number;
    revenue: number;
    days: number;
    conversionRate: number;
    /** Revenue / purchasing sessions. Used instead of AOV: transaction ids are missing in parts of the sample. */
    revenuePerConversion: number;
  };
  funnel: { step: string; sessions: number; ofStart: number; ofPrevious: number }[];
  byMedium: FunnelSegment[];
  byDevice: FunnelSegment[];
  weekly: { weekStart: string; sessions: number; conversions: number; revenue: number; conversionRate: number }[];
  /** orders: distinct transaction ids (undercounted where the sample lacks them; not displayed). */
  categories: { label: string; revenue: number; units: number; orders: number | null }[];
}

/* ---------- Homepage conversation (src/data/conversation.json) ---------- */

export type TopicIcon = "target" | "chart" | "spark" | "doc";

export interface ConversationChoice {
  id: string;
  /** Topic card title. */
  label: string;
  /** One line under the title on the topic card. */
  description: string;
  icon: TopicIcon;
  /** Katherine's answer, shown in the thread and above the filtered projects. */
  reply: string;
  /** Project category to filter to. Omit when the choice goes to a section instead. */
  category?: string;
  /** Section id to scroll to instead of filtering, e.g. "about". */
  target?: string;
}

export interface Conversation {
  /** Short messages Katherine sends on first visit, in order. */
  messages: string[];
  /** Topic cards. */
  choices: ConversationChoice[];
  /** The quick link that clears the filter and shows every project. */
  browseAll: { label: string; reply: string };
}
