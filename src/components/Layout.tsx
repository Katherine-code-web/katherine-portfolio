import { Link } from "react-router";
import { profile } from "../lib/data";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  /** "narrow" for long-form reading pages. */
  size?: "default" | "narrow";
}

export function Container({ children, className = "", size = "default" }: ContainerProps) {
  const width = size === "narrow" ? "max-w-3xl" : "max-w-6xl";
  return <div className={`mx-auto w-full ${width} px-5 sm:px-8 ${className}`}>{children}</div>;
}

const navLink = "nav-link text-ink-soft hover:text-ink";
const footLink = "nav-link text-accent hover:text-accent-deep";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper">
      <Container className="flex h-14 items-center justify-between">
        <Link to="/" className="font-serif text-[17px] whitespace-nowrap text-ink hover:text-accent sm:text-lg">
          <span className="sm:hidden">{profile.name.replace(/\s*\(.*?\)/, "")}</span>
          <span className="hidden sm:inline">{profile.name}</span>
        </Link>
        <nav className="flex items-center gap-3.5 text-[13px] sm:gap-5 sm:text-sm">
          <Link to="/#projects" className={navLink}>Projects</Link>
          <Link to="/#about" className={navLink}>About</Link>
          {profile.links.resume && (
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className={navLink}>
              Résumé
            </a>
          )}
          <Link to="/#contact" className="nav-link font-medium text-accent hover:text-accent-deep">Contact</Link>
        </nav>
      </Container>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="scroll-mt-6 border-t border-rule bg-paper-deep py-14 text-sm text-ink-soft">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif text-section text-ink">Let’s talk.</p>
          {profile.motto && <p className="mt-1 rotate-[-2deg] font-hand text-hand text-accent">{profile.motto}</p>}
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="nav-link mt-4 inline-block text-lg text-ink hover:text-accent">
              {profile.email}
            </a>
          )}
          <p className="mt-4 text-xs">© {new Date().getFullYear()} {profile.name}</p>
        </div>
        <div className="flex gap-4">
          {profile.email && <a href={`mailto:${profile.email}`} className={footLink}>Email</a>}
          {profile.links.linkedin && (
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={footLink}>LinkedIn</a>
          )}
          {profile.links.github && (
            <a href={profile.links.github} target="_blank" rel="noreferrer" className={footLink}>GitHub</a>
          )}
        </div>
      </Container>
    </footer>
  );
}
