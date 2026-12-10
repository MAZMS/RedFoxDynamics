"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * The site's only motion script. It never holds React state: it reads the page and writes
 * attributes and CSS variables, and app/globals.css does the rest.
 *
 * - Reveals: marks `[data-reveal]` elements with `data-in` when they scroll into view. It marks
 *   what is already on screen first and only then sets `<html data-motion>`, which is what
 *   switches the hidden state on. So nothing is hidden unless this script is running, and
 *   nothing on the first screen flashes. Skipped under prefers-reduced-motion.
 * - Product story: writes `data-step` on a `[data-story]` section as its steps pass.
 * - Loops: sets `data-paused` on `[data-loop]` blocks while they are off screen.
 * - Pointer glow: feeds the pointer position to the hovered `[data-glow]` element as
 *   `--mx` / `--my` (mouse and trackpad only).
 */
export function Motion() {
  const pathname = usePathname();

  // Everything that depends on what is on the page is set up again after each navigation.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const cleanups: (() => void)[] = [];

    // ---- Reveals ----
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const reveal = new IntersectionObserver(
        (entries) => {
          // The first report covers everything on the page. Anything with a pixel on screen
          // (or already scrolled past) is settled as shown before the hidden state is switched
          // on, so nothing that has been painted ever disappears. Later reports use the
          // observer's own line, a little above the bottom edge.
          const arming = !root.hasAttribute("data-motion");
          for (const e of entries) {
            const onScreen = arming ? e.boundingClientRect.top < window.innerHeight : e.isIntersecting;
            if (onScreen || e.boundingClientRect.bottom < 0) {
              e.target.setAttribute("data-in", "");
              reveal.unobserve(e.target);
            }
          }
          root.setAttribute("data-motion", "");
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
      );
      document.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => reveal.observe(el));
      cleanups.push(() => reveal.disconnect());

      // Something right at the end of a page may never cross the reveal line. Once the end of
      // the page is on screen, show whatever is still waiting.
      const end = document.querySelector("[data-page-end]");
      if (end) {
        const atEnd = new IntersectionObserver((entries) => {
          if (!entries.some((e) => e.isIntersecting) || !root.hasAttribute("data-motion")) return;
          document.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => el.setAttribute("data-in", ""));
        });
        atEnd.observe(end);
        cleanups.push(() => atEnd.disconnect());
      }
    }

    // ---- Product story: the step crossing a line in the viewport is the active one ----
    const stories = Array.from(document.querySelectorAll<HTMLElement>("[data-story]"));
    if (stories.length) {
      const wide = window.matchMedia("(min-width: 1024px)");
      let story: IntersectionObserver | null = null;
      const watch = () => {
        story?.disconnect();
        // Desktop: the middle of the screen. Phones: lower, because the stage is pinned on top.
        const line = wide.matches ? 50 : 68;
        story = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              const step = (e.target as HTMLElement).dataset.storyStep;
              const section = e.target.closest<HTMLElement>("[data-story]");
              if (step && section) section.dataset.step = step;
            }
          },
          { rootMargin: `-${line}% 0px -${100 - line}% 0px`, threshold: 0 },
        );
        for (const s of stories) {
          s.setAttribute("data-story-live", "");
          s.querySelectorAll("[data-story-step]").forEach((el) => story!.observe(el));
        }
      };
      watch();
      wide.addEventListener("change", watch);
      cleanups.push(() => {
        story?.disconnect();
        wide.removeEventListener("change", watch);
      });
    }

    // ---- Loops rest while off screen ----
    const loops = document.querySelectorAll("[data-loop]");
    if (loops.length) {
      const loop = new IntersectionObserver(
        (entries) => {
          for (const e of entries) e.target.toggleAttribute("data-paused", !e.isIntersecting);
        },
        { rootMargin: "120px 0px" },
      );
      loops.forEach((el) => loop.observe(el));
      cleanups.push(() => loop.disconnect());
    }

    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);

  // Pointer glow, once for the whole site.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let last: PointerEvent | null = null;

    const apply = () => {
      frame = 0;
      if (!last || !(last.target instanceof Element)) return;
      const el = last.target.closest<HTMLElement>("[data-glow]");
      if (!el) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${last.clientX - box.left}px`);
      el.style.setProperty("--my", `${last.clientY - box.top}px`);
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
