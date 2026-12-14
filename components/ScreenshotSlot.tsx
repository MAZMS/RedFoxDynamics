import { Picture, shotSources } from "./Picture";
import { cx } from "./ui";

/** One entry of `site.screenshots` (lib/site.ts): the PNG's path in /public and its own size in pixels. */
export type Shot = { src: string; width: number; height: number };

/**
 * Browser-style frame around a real product screenshot.
 *
 * Renders nothing until the shot's `src` is set (see `site.screenshots` in lib/site.ts). There is
 * deliberately no "coming soon" state: the site only shows the real product.
 *
 * `tilt` leans the frame back in 3D and straightens it as it scrolls into view (browsers with
 * scroll timelines; elsewhere it is simply flat).
 */
export function ScreenshotSlot({
  shot,
  alt,
  path,
  className,
  tilt = false,
  priority = false,
}: {
  shot: Shot;
  alt: string;
  path: string;
  className?: string;
  tilt?: boolean;
  /** True when the screenshot is in the first screen: it then loads first instead of lazily. */
  priority?: boolean;
}) {
  if (!shot.src) return null;
  return (
    <div className={cx(tilt && "tilt-wrap", className)}>
      <figure className={cx("overflow-hidden rounded-xl border border-line bg-surface", tilt && "tilt")}>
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
        <Picture
          sources={shotSources(shot.src, shot.width)}
          width={shot.width}
          height={shot.height}
          alt={alt}
          sizes="(min-width: 1152px) 1072px, calc(100vw - 2rem)"
          priority={priority}
          className="block h-auto w-full"
        />
      </figure>
    </div>
  );
}
