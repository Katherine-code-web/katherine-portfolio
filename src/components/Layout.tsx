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

const navLink = "text-ink-soft hover:text-cobalt";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper">
      <Container className="flex h-14 items-center justify-between">
        <Link to="/" className="font-serif text-lg text-ink hover:text-cobalt">
          {profile.name}
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link to="/#projects" className={navLink}>Projects</Link>
          <Link to="/#about" className={navLink}>About</Link>
          {profile.links.resume && (
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className="font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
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
    <footer className="border-t border-rule py-8 text-sm text-ink-faint">
      <Container className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <div className="flex gap-4">
          {profile.email && <a href={`mailto:${profile.email}`} className={navLink}>Email</a>}
          {profile.links.linkedin && (
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={navLink}>LinkedIn</a>
          )}
          {profile.links.github && (
            <a href={profile.links.github} target="_blank" rel="noreferrer" className={navLink}>GitHub</a>
          )}
        </div>
      </Container>
    </footer>
  );
}
