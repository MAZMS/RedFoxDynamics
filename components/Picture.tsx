// Real screenshots, served small. The files are written by scripts/optimize-screenshots.mjs:
// AVIF for current browsers, WebP or the original PNG for the rest. Width and height are always
// set so the page never jumps while an image loads.

type Sources = { avif: string; webp: string; src: string };

/** Web versions of a full 2880x1800 screenshot, given its PNG path in /public. */
export function shotSources(png: string): Sources {
  const base = png.replace(/\.png$/, "");
  return {
    avif: [1080, 1440, 2880].map((w) => `${base}-${w}.avif ${w}w`).join(", "),
    webp: `${base}-1440.webp`,
    src: png,
  };
}

/** A close-up crop used by the pinned product story. */
export function cropSources(name: string): Sources {
  const base = `/screenshots/story/${name}`;
  return { avif: `${base}.avif`, webp: `${base}.webp`, src: `${base}.webp` };
}

export function Picture({
  sources,
  width,
  height,
  alt,
  sizes,
  priority = false,
  className,
}: {
  sources: Sources;
  width: number;
  height: number;
  alt: string;
  /** Needed when `sources.avif` lists several widths. */
  sizes?: string;
  /** True only for an image that is in the first screen. */
  priority?: boolean;
  className?: string;
}) {
  return (
    <picture>
      <source type="image/avif" srcSet={sources.avif} sizes={sizes} />
      <source type="image/webp" srcSet={sources.webp} />
      {/* A static export has no image optimizer, so a plain <img> is used. */}
      <img
        src={sources.src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
