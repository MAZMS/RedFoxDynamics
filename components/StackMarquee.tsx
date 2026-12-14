import { architecture } from "@/lib/content";
import { Container } from "./ui";

/** Scrolling strip of the cloud services Redfox actually runs on (from architecture.stack). */
export function StackMarquee() {
  // Rows marked `local` (the runner on your own computer) are not a cloud service, so they stay out.
  const items = architecture.stack.filter((s) => !("local" in s && s.local)).flatMap((s) => s.value.split(", "));
  // Two identical copies side by side; the track slides by exactly one copy, so the loop is seamless.
  const loop = [...items, ...items];

  return (
    <div className="border-t border-line">
      <Container className="flex items-center gap-6 py-5">
        <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Runs on</p>
        <div data-loop className="marquee relative min-w-0 flex-1 overflow-hidden">
          <ul className="marquee-track flex w-max" aria-label={items.join(", ")}>
            {loop.map((item, i) => (
              <li
                key={`${item}-${i}`}
                aria-hidden="true"
                className="flex shrink-0 items-center gap-6 pr-6 font-mono text-[13px] text-fg/80"
              >
                <span>{item}</span>
                <span className="h-1 w-1 rotate-45 bg-line-strong" />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </div>
  );
}
