interface Props {
  src: string;
  title: string;
}

/**
 * Inline view of a published dashboard (Tableau Public, Looker Studio, Power BI publish-to-web…).
 * Used when a project has `embed: true` and a `demoUrl`. The link below is the fallback for sites
 * that refuse to be framed.
 */
export function DashboardEmbed({ src, title }: Props) {
  return (
    <figure className="mt-8">
      <div className="aspect-[4/3] w-full overflow-hidden border border-rule bg-white sm:aspect-[16/10]">
        <iframe
          src={src}
          title={`${title}: live dashboard`}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
        />
      </div>
      <figcaption className="mt-2 flex justify-between text-xs text-ink-faint">
        <span>Live dashboard</span>
        <a href={src} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 hover:text-accent-deep">
          Open full screen ↗
        </a>
      </figcaption>
    </figure>
  );
}
