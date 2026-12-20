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
  /**
   * How the card's preview looks, so each project has its own identity.
   * "figure": the headline number set large over the cover. "facts": the metrics as a strip over the cover.
   * Omit for the plain cover (or the drawn dashboard when `dashboard` is set).
   */
  look?: "figure" | "facts";
}

export interface SkillGroup {
  category: string;
  items: string[];
  /** Project categories this group matters for; used to rank skills when a filter is on. */
  categories?: string[];
}

/** One stop on the "How I got here" timeline in the About section. */
export interface TimelineStop {
  /** Short label above the stop, e.g. "Boston" or "Now". */
  when: string;
  title: string;
  /** One line under the title, always visible. */
  place: string;
  /** Shown when the stop is selected. */
  detail: string;
  /** Handwritten aside beside the detail. Empty hides it. */
  note?: string;
  /** Optional link from the detail: "/projects/slug" or "#section". */
  href?: string;
  cta?: string;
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
  /** Hero heading, one line per sentence, e.g. "A curious mind. A creative strategist." The last word gets a hand-drawn circle. */
  greeting?: string;
  /** Short introduction under the tagline, in her own voice. */
  intro?: string;
  /** Conversational line above the hero buttons, e.g. "What would you like to explore today?" */
  prompt?: string;
  /** Brand line, handwritten in the footer. */
  motto?: string;
  location: string;
  email: string;
  /** Portrait under /public, e.g. "/avatar.jpg". Empty shows a monogram. */
  avatar?: string;
  /** Handwritten notes beside the portrait: a greeting, or facts. 2 at most. */
  notes?: string[];
  /** Headline numbers in the hero strip. 3–4 recommended. */
  highlights?: HighlightStat[];
  /** "How I got here" stops, oldest first. */
  timeline?: TimelineStop[];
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

/* ---------- Coffee chat (src/data/conversation.json) ---------- */

export type ChatLink = "resume" | "linkedin" | "email";

export interface ChatQuestion {
  id: string;
  /** What the visitor asks. */
  question: string;
  /** Katherine's answer. Facts only. */
  reply: string;
  /** Project category the grid filters to. Omit for questions about her rather than her work. */
  category?: string;
  /** Slug of the project that best answers the question; shown beside the reply and marked in the grid. */
  project?: string;
  /** Section the answer points to, e.g. "story". */
  target?: string;
  /** Contact links offered with the answer. Missing links (e.g. no résumé yet) are left out. */
  links?: ChatLink[];
}

export interface Conversation {
  title: string;
  /** Katherine's first message. */
  opening: string;
  questions: ChatQuestion[];
  /** Quick link that clears the filter and jumps to every project. */
  browseAll: { label: string };
}
