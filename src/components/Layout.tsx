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

/**
 * Contact, as an invitation: the line, what she is interested in, and every way to reach her.
 * Warm and light (no large dark area); the motto stays handwritten.
 */
export function SiteFooter() {
  const interests = (profile.interests ?? []).filter(Boolean);
  const pill =
    "group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-rule bg-white px-4 text-sm font-medium text-ink transition-colors duration-200 hover:border-sage-deep hover:bg-sage-soft";
  return (
    <footer id="contact" className="scroll-mt-6 border-t border-rule bg-paper-deep pt-16 pb-10 text-sm text-ink-soft">
      <Container>
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <p className="text-eyebrow uppercase tracking-[0.18em] text-sage-deep">Contact</p>
            <p className="mt-3 max-w-[16ch] font-serif text-section leading-[1.1] text-ink sm:text-[3.25rem]">{profile.invite || "Let’s talk."}</p>
            {profile.motto && <p className="mt-2 rotate-[-2deg] font-hand text-hand text-accent">{profile.motto}</p>}
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="nav-link mt-6 inline-block font-serif text-2xl text-ink hover:text-accent">
                {profile.email}
              </a>
            )}
          </div>
          {interests.length > 0 && (
            <div>
              <p className="text-eyebrow uppercase tracking-[0.18em] text-ink-faint">Happy to talk about</p>
              <ul className="mt-3 space-y-2">
                {interests.map((x) => (
                  <li key={x} className="flex items-center gap-3 text-[15px] text-ink">
                    <span aria-hidden className="size-1.5 rounded-full bg-sage-deep" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-2.5">
          {profile.email && (
            <a href={`mailto:${profile.email}`} className={pill}>
              Email me <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </a>
          )}
          {profile.links.linkedin && (
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={pill}>
              LinkedIn ↗
            </a>
          )}
          {profile.links.github && (
            <a href={profile.links.github} target="_blank" rel="noreferrer" className={pill}>
              GitHub ↗
            </a>
          )}
          {profile.links.resume && (
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className={pill}>
              View résumé ↗
            </a>
          )}
        </div>

        <p className="mt-12 border-t border-rule pt-5 text-xs">
          © {new Date().getFullYear()} {profile.name} · {profile.location}
        </p>
      </Container>
    </footer>
  );
}
