import { site } from "@/lib/site";
import { ArrowUpRight } from "./ui";

export function FounderCard() {
  const { founder } = site;
  const initials = founder.name
    .split(" ")
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join("");

  const links = [
    { label: "GitHub", href: founder.github },
    { label: "LinkedIn", href: founder.linkedin },
    { label: site.email, href: `mailto:${site.email}` },
  ].filter((l) => l.href);

  return (
    <div className="rounded-lg border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-4">
        {founder.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={founder.photo}
            alt={founder.name}
            className="h-14 w-14 rounded-md border border-line-strong object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-md border border-line-strong bg-bg font-mono text-sm text-fg"
          >
            {initials}
          </div>
        )}
        <div>
          <p className="text-base font-medium text-fg">{founder.name}</p>
          <p className="mt-0.5 font-mono text-[12px] text-muted">{founder.role}</p>
        </div>
      </div>
      <p className="mt-5 text-[14px] leading-7 text-muted">
        Builds and runs the platform end to end: the data pipelines, the Gemini integration, the sending
        infrastructure and the web app.
      </p>
      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
        {links.map((l) => {
          const external = l.href.startsWith("http");
          return (
            <li key={l.label}>
              <a
                href={l.href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex items-center gap-1.5 font-mono text-[12px] text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-fg"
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
