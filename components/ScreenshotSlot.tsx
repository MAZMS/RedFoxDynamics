import { cx } from "./ui";

/**
 * Browser-style frame around a real product screenshot.
 *
 * Renders nothing until `src` is set (see `site.screenshots` in lib/site.ts). Google rejects
 * sites that look like placeholders, so there is deliberately no "coming soon" state.
 */
export function ScreenshotSlot({
  src,
  alt,
  path,
  className,
}: {
  src?: string;
  alt: string;
  path: string;
  className?: string;
}) {
  if (!src) return null;
  return (
    <figure className={cx("overflow-hidden rounded-xl border border-line bg-surface", className)}>
      <div className="flex h-9 items-center gap-3 border-b border-line px-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </div>
        <div className="mx-auto flex h-6 min-w-0 max-w-sm flex-1 items-center justify-center rounded border border-line bg-bg px-3">
          <span className="truncate font-mono text-[11px] text-muted">{path}</span>
        </div>
        <span className="w-[42px]" aria-hidden="true" />
      </div>
      {/* A static export has no image optimizer, so a plain <img> is used. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="block h-auto w-full" />
    </figure>
  );
}
