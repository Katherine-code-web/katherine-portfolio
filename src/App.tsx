import { useEffect, useLayoutEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router";
import { SiteFooter, SiteHeader } from "./components/Layout";
import Home from "./pages/Home";
import ProjectDetail from "./pages/ProjectDetail";
import NotFound from "./pages/NotFound";

/**
 * Scroll to top on page change, or to #section when the URL has a hash.
 * Going back (browser back button) returns to where the visitor was on that page.
 */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const lastY = useRef(0);
  const prev = useRef({ key, place: "" });

  useEffect(() => {
    // The site restores positions itself; the browser's own restore would also jump to the #hash after going back.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const track = () => (lastY.current = window.scrollY);
    window.addEventListener("scroll", track, { passive: true });
    return () => window.removeEventListener("scroll", track);
  }, []);

  useLayoutEffect(() => {
    const place = pathname + hash;
    const moved = place !== prev.current.place;
    // Remember where the page we are leaving was scrolled to, under its history entry.
    positions.current.set(prev.current.key, lastY.current);
    prev.current = { key, place };
    const saved = positions.current.get(key);
    if (type === "POP" && saved !== undefined && moved) {
      window.scrollTo({ top: saved, behavior: "instant" });
    } else if (!moved) {
      // Same page, new query (a filter changed): stay put.
    } else if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    } else {
      // A new page starts at the top at once; the site's smooth scrolling is for in-page links only.
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    lastY.current = window.scrollY;
  }, [pathname, hash, key, type]);
  return null;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollManager />
      <SiteHeader />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}
