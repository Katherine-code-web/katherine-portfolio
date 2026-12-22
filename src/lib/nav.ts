/**
 * Keeps the visitor's place across a visit to a case study: the homepage filter (?category=)
 * and whether the visitor has opened a Get to Know Me topic. Stored for the session only.
 */
const SEARCH_KEY = "home-search";
const THREAD_KEY = "chat-thread";

function read(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function rememberHomeSearch(search: string) {
  try {
    sessionStorage.setItem(SEARCH_KEY, search);
  } catch {
    /* private mode: links fall back to the plain homepage */
  }
}

/** A link back to a homepage section that keeps the filter the visitor had, e.g. "/?category=Data%20%26%20BI#projects". */
export function homeHref(section: string) {
  const search = read(SEARCH_KEY) ?? "";
  return `/${search.startsWith("?") ? search : ""}#${section}`;
}

/** True when the visitor has opened a Get to Know Me topic this session. */
export function chatInProgress() {
  try {
    const ids = JSON.parse(read(THREAD_KEY) ?? "[]");
    return Array.isArray(ids) && ids.length > 0;
  } catch {
    return false;
  }
}
