import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../theme";
import { MONO } from "../fonts";
import { Background } from "./Background";
import { Headline } from "./Kinetic";
import { useEnter } from "./anim";
import { useLayout } from "./layout";

/** Monospace chapter badge, e.g. "01 / RECON". */
export const ChapterBadge: React.FC<{ index: string; label: string; size?: number }> = ({ index, label, size = 20 }) => {
  const p = useEnter(0, 14);
  const frame = useCurrentFrame();
  // Label types on like a terminal readout.
  const shown = Math.max(0, Math.min(label.length, Math.floor((frame - 4) * 1.4)));
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: size,
        letterSpacing: "0.22em",
        color: C.muted,
        display: "flex",
        alignItems: "center",
        gap: "0.7em",
        opacity: p,
        transform: `translateX(${(1 - p) * -16}px)`,
      }}
    >
      <span style={{ width: size * 1.6, height: 1, background: C.accent, transform: `scaleX(${p})`, transformOrigin: "left" }} />
      <span style={{ color: C.accent, fontWeight: 500 }}>{index}</span>
      <span style={{ color: C.dim }}>/</span>
      <span>{label.slice(0, shown)}</span>
    </div>
  );
};

/**
 * Shared layout for the four product chapters: badge + kinetic headline on top, a stage for the
 * centerpiece below. Landscape keeps the header top-left; vertical stacks it above a taller stage.
 */
export const ChapterFrame: React.FC<{
  index: string;
  label: string;
  headline: string;
  children: React.ReactNode;
}> = ({ index, label, headline, children }) => {
  const { vertical, padX, safeTop, safeBottom } = useLayout();
  const headerHeight = vertical ? 340 : 210;
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: padX, right: padX, top: safeTop }}>
        <ChapterBadge index={index} label={label} size={vertical ? 24 : 20} />
        <div style={{ marginTop: vertical ? 30 : 22 }}>
          <Headline text={headline} delay={6} size={vertical ? 84 : 76} maxWidth={vertical ? 900 : undefined} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: safeTop + headerHeight,
          bottom: safeBottom,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
