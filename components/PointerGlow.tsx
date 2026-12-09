"use client";

import { useEffect } from "react";

/**
 * Feeds the pointer position to the hovered `[data-glow]` element as `--mx` / `--my`
 * (pixels from its top-left corner). The glow itself is plain CSS (.glow-card, .grid-lit).
 * Mouse and trackpad only; touch screens keep the static look.
 */
export function PointerGlow() {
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
