import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Words } from "./Reveal";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/** Page column. Matches the hairline frame drawn by the layout. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10", className)}>{children}</div>;
}

/** Entrance delay for an `.intro` element, in ms (plays once when the page opens). */
export const after = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Title block at the top of an inner page: a large title whose words slide up as the page
 * opens, over the hairline grid. A plain-text title is split into words; anything else is
 * rendered as given.
 */
export function PageHeader({ eyebrow, title, lede }: { eyebrow: string; title: ReactNode; lede?: ReactNode }) {
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="grid-bg grid-top" />
      <Container className="relative pb-14 pt-16 sm:pb-20 sm:pt-24">
        <Eyebrow className="intro">{eyebrow}</Eyebrow>
        <h1 className="load-words mt-5 max-w-4xl text-[clamp(2.5rem,7vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-fg">
          {typeof title === "string" ? <Words text={title} /> : title}
        </h1>
        {lede ? (
          <p className="intro mt-6 max-w-2xl text-[16px] leading-7 text-muted sm:text-[18px] sm:leading-8" style={after(300)}>
            {lede}
          </p>
        ) : null}
      </Container>
    </div>
  );
}

/** A full-width band separated from the previous one by a 1px rule. */
export function Section({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cx("border-t border-line py-20 sm:py-32", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("font-mono text-[11px] uppercase tracking-[0.14em] text-muted", className)}>{children}</p>
  );
}

export function SectionHeading({
  label,
  title,
  lede,
  aside,
}: {
  label: string;
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
}) {
  // Reveals itself when scrolled to: the label fades in, the title's words slide up, then the rest.
  return (
    <div data-reveal="words" className="mb-12 flex flex-col gap-6 sm:mb-14 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <Eyebrow className="rv">{label}</Eyebrow>
        <h2 className="mt-4 text-[clamp(1.875rem,4.6vw,3.25rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-fg">
          {typeof title === "string" ? <Words text={title} /> : title}
        </h2>
        {lede ? (
          <p className="rv mt-5 max-w-xl text-[16px] leading-7 text-muted sm:text-[17px]" style={{ "--ri": 3 } as CSSProperties}>
            {lede}
          </p>
        ) : null}
      </div>
      {aside ? (
        <div className="rv shrink-0" style={{ "--ri": 4 } as CSSProperties}>
          {aside}
        </div>
      ) : null}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md";

const buttonBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50";
const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-bg hover:bg-accent-hover",
  secondary: "border border-line-strong bg-transparent text-fg hover:border-[#3a3a3a] hover:bg-surface-2",
  ghost: "text-muted hover:text-fg",
};
const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cx(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

/** Link styled as a button. Internal paths use next/link; mailto/external use <a>. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">) {
  const cls = buttonClass(variant, size, className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...rest}>
      {children}
    </a>
  );
}

/** Small monospace chip, e.g. a roadmap version on a pricing feature. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded border border-line-strong px-1.5 py-px font-mono text-[10px] leading-4 tracking-wider text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cx("h-3.5 w-3.5", className)} fill="none" aria-hidden="true">
      <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cx("h-3 w-3", className)} fill="none" aria-hidden="true">
      <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cx("h-3.5 w-3.5", className)} fill="none" aria-hidden="true">
      <path d="m3 8.5 3 3 7-7" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Text link with a trailing arrow, used for "see more" links under sections. */
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
    >
      {children}
      <ArrowRight className="transition-transform duration-150 group-hover:translate-x-0.5" />
    </Link>
  );
}
