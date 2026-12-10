import { Fragment, ViewTransition, type CSSProperties, type ReactNode } from "react";

// Small building blocks for the motion in app/globals.css. They only add markup and CSS
// variables; whether anything moves is decided there (and by components/Motion.tsx).

/**
 * Splits a heading into words that can slide up from behind their own baseline.
 * Inside `.load-words` they play once when the page opens; inside a `[data-reveal]` block they
 * play when it scrolls into view. `start` offsets the stagger when two headings follow each other.
 */
export function Words({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="w">
            <span style={{ "--wi": start + i } as CSSProperties}>{word}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/**
 * A whole number that counts up from `from` to `to` when its `[data-reveal]` block comes into
 * view. Without motion it simply shows `to`. Screen readers get the final number.
 */
export function Count({ from = 0, to, className }: { from?: number; to: number; className?: string }) {
  return (
    <span className={className ? `tabular-nums ${className}` : "tabular-nums"}>
      <span className="count" aria-hidden="true" style={{ "--from": from, "--to": to } as CSSProperties} />
      <span className="sr-only">{to}</span>
    </span>
  );
}

/** Stagger position for a `.rv` element or a `.rule-draw` line inside a `[data-reveal]` block. */
export const ri = (n: number) => ({ "--ri": n }) as CSSProperties;

/**
 * Cross-fades one page into the next on in-site navigation (browsers with view transitions;
 * elsewhere pages simply swap). It has to wrap each page, not sit in the layout: a layout stays
 * mounted across navigations, so its enter and exit would never fire. The header keeps still
 * through its own view-transition-name (components/Header.tsx, app/globals.css).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
