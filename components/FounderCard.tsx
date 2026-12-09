import { site } from "@/lib/site";
import { ArrowUpRight } from "./ui";

function ChannelIcon({ label }: { label: string }) {
  if (label === "YouTube") {
    return (
      <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="currentColor" aria-hidden="true">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

export function FounderCard() {
  const { founder } = site;
  const photo: string = founder.photo;
  const links = [
    { label: "GitHub", href: founder.github },
    { label: "LinkedIn", href: founder.linkedin as string },
    { label: site.email, href: `mailto:${site.email}` },
  ].filter((l) => l.href);

  return (
    <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={founder.name} className="h-14 w-14 rounded-full border border-line-strong object-cover" />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-line-strong bg-bg font-mono text-[15px] text-fg"
          >
            {founder.name.slice(0, 1)}
          </div>
        )}
        <div>
          <p className="text-[17px] font-medium text-fg">{founder.name}</p>
          <p className="mt-0.5 text-[14px] text-muted">{founder.role}</p>
        </div>
      </div>
      <p className="mt-5 text-[15px] leading-7 text-muted">{founder.bio}</p>

      {/* The build, posted in public. Each card uses that account's own profile picture. */}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {founder.channels.map((c) => (
          <li key={c.href}>
            <a
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              data-glow
              className="glow-card group flex items-center gap-3 rounded-lg border border-line bg-bg p-3 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-line-strong"
            >
              <span className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.avatar}
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  className="h-10 w-10 rounded-full border border-line-strong object-cover"
                />
                <span className="absolute -bottom-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border border-line-strong bg-bg text-fg">
                  <ChannelIcon label={c.label} />
                </span>
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-medium text-fg">{c.label}</span>
                <span className="block truncate font-mono text-[12px] text-muted">{c.handle}</span>
              </span>
              <ArrowUpRight className="ml-auto shrink-0 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
            </a>
          </li>
        ))}
      </ul>

      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
        {links.map((l) => {
          const external = l.href.startsWith("http");
          return (
            <li key={l.label}>
              <a
                href={l.href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex items-center gap-1.5 text-[14px] text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-fg"
              >
                {l.label}
                {external ? <ArrowUpRight className="text-muted" /> : null}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
