import { Link } from "react-router";
import { profile } from "../lib/data";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  /** "narrow" for long-form reading pages. */
  size?: "default" | "narrow";
}

export function Container({ children, className = "", size = "default" }: ContainerProps) {
  const width = size === "narrow" ? "max-w-3xl" : "max-w-5xl";
  return <div className={`mx-auto w-full ${width} px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <Container className="flex h-14 items-center justify-between">
        <Link to="/" className="font-semibold tracking-tight text-slate-900">
          {profile.name}
        </Link>
        <nav className="flex items-center gap-5 text-sm text-slate-600">
          <Link to="/#projects" className="hover:text-slate-900">Projects</Link>
          <Link to="/#about" className="hover:text-slate-900">About</Link>
          {profile.links.resume && (
            <a
              href={profile.links.resume}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-slate-900 px-3 py-1.5 font-medium text-white hover:bg-slate-700"
            >
              Résumé
            </a>
          )}
        </nav>
      </Container>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 py-8 text-sm text-slate-500">
      <Container className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <div className="flex gap-4">
          <a href={`mailto:${profile.email}`} className="hover:text-slate-900">Email</a>
          {profile.links.linkedin && (
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-slate-900">LinkedIn</a>
          )}
          {profile.links.github && (
            <a href={profile.links.github} target="_blank" rel="noreferrer" className="hover:text-slate-900">GitHub</a>
          )}
        </div>
      </Container>
    </footer>
  );
}
