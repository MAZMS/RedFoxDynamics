import { cx } from "./ui";

/**
 * Browser-chrome frame for a real product screenshot.
 *
 * Pass `src` once a real, unedited capture of the MVP exists (see `site.screenshots` in
 * lib/site.ts). Without `src` the frame renders an empty, clearly-unfilled state rather than a
 * fake mock-up: reviewers check for real software, so nothing here imitates a UI.
 */
export function ScreenshotSlot({
  label,
  src,
  alt,
  path,
  className,
}: {
  label: string;
  src?: string;
  alt: string;
  path: string;
  className?: string;
}) {
  return (
    <figure className={cx("overflow-hidden rounded-lg border border-line bg-surface", className)}>
      <div className="flex h-9 items-center gap-3 border-b border-line px-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </div>
        <div className="mx-auto flex h-6 min-w-0 max-w-sm flex-1 items-center justify-center rounded border border-line bg-bg px-3">
          <span className="truncate font-mono text-[11px] text-muted">{path}</span>
        </div>
        <span className="hidden font-mono text-[10px] tracking-wider text-muted sm:block">{label}</span>
      </div>

      {src ? (
        // A static export has no image optimizer, so a plain <img> is the honest choice here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="block h-auto w-full" />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (screenshot not yet added)`}
          className="flex aspect-[16/10] items-center justify-center bg-bg [background-image:linear-gradient(var(--color-surface)_1px,transparent_1px),linear-gradient(90deg,var(--color-surface)_1px,transparent_1px)] [background-size:32px_32px]"
        >
          <div className="rounded border border-dashed border-line-strong bg-bg px-4 py-3 text-center">
            <p className="font-mono text-[11px] tracking-wider text-fg">{label}</p>
            <p className="mt-1 font-mono text-[10px] text-muted">capture pending</p>
          </div>
        </div>
      )}
    </figure>
  );
}
