import { site } from "@/lib/site";
import { ArrowUpRight } from "./ui";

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
