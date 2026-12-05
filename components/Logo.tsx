import { cx } from "./ui";

/** The Redfox chevron. Same geometry as the original brand mark. */
export function LogoMark({ className, strokeWidth = 6 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 68 76"
      className={cx("text-accent", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="miter"
      strokeMiterlimit={10}
      overflow="visible"
      aria-hidden="true"
    >
      <path d="M4 4L34 26.5L64 4L34 70Z" />
    </svg>
  );
}

/** `compact` drops "DYNAMICS" below the sm breakpoint so the header fits a 360px phone. */
export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cx("flex items-center gap-2.5", className)}>
      <LogoMark className="h-[22px] w-[20px]" />
      <span className="whitespace-nowrap text-[13px] font-semibold tracking-[0.18em] text-fg">
        REDFOX <span className={cx("text-muted", compact && "hidden sm:inline")}>DYNAMICS</span>
      </span>
    </span>
  );
}
