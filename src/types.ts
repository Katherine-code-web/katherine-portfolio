/**
 * Data contracts. src/data/projects.json and src/data/profile.json are the
 * only sources of content; github-cache.json is generated at build time.
 */

/**
 * What kind of number a metric is, shown beside it so visitors never mistake an estimate for a result.
 * result: something that happened. finding: what an analysis of (public) data showed. projection: a model's output.
 * estimate: a market-size or research figure. scope: size of the work (scenarios, tests, data analyzed). product: what the product does.
 */
export type MetricKind = "result" | "finding" | "projection" | "estimate" | "scope" | "product";

export interface Metric {
  /** Headline number, e.g. "+18%" or "$1.2M" */
  value: string;
  /** What the number measures, e.g. "conversion lift" */
  label: string;
  kind?: MetricKind;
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
  /** One sentence: the detail page's lede. */
  summary: string;
  /** Card: the business challenge in one sentence. */
  challenge?: string;
  /** Card: what Katherine did, in one sentence. */
  contribution?: string;
  /** Card: the key insight or outcome, in one sentence. Facts from the project only. */
  insight?: string;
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
   * The card's cover, by project type (the drawn dashboard is used when `dashboard` is set):
   * "scenario": a model's projection against its target (needs `scenario`). "report": a market-research sheet built from the metrics.
   * "product": the real product screenshot in a browser frame.
   */
  look?: "scenario" | "report" | "product";
  /** A recognition the project earned, shown near the top of the case study. Team awards say so in `note`. */
  achievement?: { title: string; event: string; note?: string };
  /** true: a team project. The case study then separates `mine` (her part) from the team's method (`approach`). */
  team?: boolean;
  /** What Katherine did herself, one short item each. */
  mine?: string[];
  /** The process diagram: 3–6 short labels, input to output, condensed from `approach`. */
  process?: string[];
  /** How `findings` were produced; "projection" labels them as model output, not observed results. */
  findingsKind?: MetricKind;
  /** What the work does not claim: data caveats, model limits. Empty hides the section. */
  limitations?: string[];
  /** The lightweight interactive preview on the case study. "walkthrough" steps through `approach` beside the screenshot. */
  preview?: "ga4-funnel" | "towerguard-scenarios" | "timori-tiers" | "walkthrough";
  /** TowerGuard preview: the published scenarios and only the figures published for each. */
  scenarios?: { name: string; color: string; detail: string; figures: Metric[] }[];
  /** Reference lines named in the model, e.g. FAA and NATCA staffing targets. */
  targets?: { label: string; y: number }[];
  /** Timori preview: the partnership tiers as published. Empty strings hide a field. */
  tiers?: { name: string; upfront: string; terms: string }[];
  /** Heading of the interactive preview, e.g. "Explore the scenario model". */
  previewTitle?: string;
  /** Her own work in detail. Only facts from the project; empty parts hide. */
  myWork?: {
    deliverables?: string[];
    methods?: string[];
    challenges?: string[];
    /** A choice she made and the reason for it. */
    decisions?: { what: string; why: string }[];
    /** How the work served the project's goal. */
    supports?: string;
  };
  /** Business recommendations drawn from the analysis. Shown as recommendations, never as results. */
  implications?: { matters?: string[]; actions?: string[]; tradeoffs?: string[]; measure?: string[] };
  /** Numbers for the scenario cover, all from the model's published results. */
  scenario?: {
    label: string;
    from: { x: string; y: number };
    to: { x: string; y: number };
    target: { label: string; y: number };
  };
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

export interface GlanceItem {
  title: string;
  place: string;
  when: string;
}

export interface HighlightStat {
  /** Headline number; numeric part counts up, e.g. "$365.4B", "360,129". */
  value: string;
  label: string;
  kind?: MetricKind;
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
  /** Three focus areas shown under the name, e.g. Marketing Analytics · Business Analytics · Digital Products. */
  focus?: string[];
  /** A few core skills as tags in the hero; the full list stays in About. */
  coreSkills?: string[];
  /** Katherine's speech bubble beside the portrait; it opens Get to Know Me. Emoji allowed (her own words). */
  hello?: string;
  /** Footer invitation, e.g. "Good conversations. Better possibilities." */
  invite?: string;
  /** Professional interests listed in the footer. */
  interests?: string[];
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
  /** "At a glance": the professional profile a recruiter scans. Experience is anonymized (no employer names). */
  glance?: {
    education?: GlanceItem[];
    experience?: GlanceItem[];
    expertise?: string[];
    domains?: string[];
    achievements?: string[];
    certifications?: string[];
  };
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

/* ---------- Get to Know Me (src/data/conversation.json) ---------- */

export type ChatLink = "resume" | "linkedin" | "email";

export type TopicIcon = "target" | "chart" | "spark" | "path" | "award" | "doc";

export interface ChatQuestion {
  id: string;
  /** Topic card title, e.g. "Marketing & Customer Insights". Topics only. */
  title?: string;
  /** Topic card line, e.g. "Explore my marketing analytics experience." */
  description?: string;
  icon?: TopicIcon;
  /** Skills the answer shows, as tags under it. */
  skills?: string[];
  /** What the visitor asks. */
  question: string;
  /** Katherine's answer, at most three short messages: relevant experience and approach,
   *  a real project and her part in it, an invitation to the evidence. Facts only. */
  reply: string[];
  /** Offered only as a follow-up, never in the full question list. */
  deep?: boolean;
  /** Project category the grid filters to. Omit for questions about her rather than her work. */
  category?: string;
  /** Slug of the project that best answers the question; shown beside the reply and marked in the grid. */
  project?: string;
  /** Section the answer points to, e.g. "story". */
  target?: string;
  /** Contact links offered with the answer. Missing links (e.g. no résumé yet) are left out. */
  links?: ChatLink[];
  /** Ids of the questions offered next, so the conversation carries on instead of repeating the full list. */
  followUps?: string[];
}

export interface Conversation {
  title: string;
  subtitle: string;
  /** Label of the hero's entry point, e.g. "Get to know me". */
  welcome: string;
  /** Katherine's first message. */
  opening: string;
  /** Topic ids, shown as cards before anything is asked and under "Explore another area". */
  topics: string[];
  questions: ChatQuestion[];
  /** Quick link that clears the filter and jumps to every project. */
  browseAll: { label: string };
}
