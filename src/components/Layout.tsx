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

const navLink = "text-ink-soft hover:text-accent";
const footLink = "text-oat underline underline-offset-4 hover:text-paper";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper">
      <Container className="flex h-14 items-center justify-between">
        <Link to="/" className="font-serif text-lg text-ink hover:text-accent">
          <span className="sm:hidden">{profile.name.replace(/\s*\(.*?\)/, "")}</span>
          <span className="hidden sm:inline">{profile.name}</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm sm:gap-5">
          <Link to="/#projects" className={navLink}>Projects</Link>
          <Link to="/#about" className={navLink}>About</Link>
          {profile.links.resume && (
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className={navLink}>
              Résumé
            </a>
          )}
          <Link to="/#contact" className="font-medium text-accent underline underline-offset-4 hover:text-accent-deep">Contact</Link>
        </nav>
      </Container>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="scroll-mt-6 border-t border-rule bg-ink py-12 text-sm text-oat">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif text-3xl text-paper">Let’s talk.</p>
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="mt-2 inline-block text-lg text-paper underline underline-offset-4 hover:text-oat">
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
