import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { SANS } from "../fonts";
import { enterAt } from "./anim";

export type KineticWord = { text: string; at: number; color?: string; breakAfter?: boolean };

/** Words that snap in one by one at given scene-local frames (usually narration timestamps). */
export const KineticWords: React.FC<{
  words: KineticWord[];
  size: number;
  weight?: number;
  color?: string;
  align?: "left" | "center";
  maxWidth?: number;
  lineHeight?: number;
}> = ({ words, size, weight = 700, color = C.fg, align = "center", maxWidth, lineHeight = 1.05 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        fontFamily: SANS,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: "-0.03em",
        lineHeight,
        textAlign: align,
        maxWidth,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: "0.24em",
      }}
    >
      {words.map((w, i) => {
        const p = enterAt(frame, fps, w.at, 9);
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: "inline-block",
                color: w.color ?? color,
                opacity: p,
                transform: `translateY(${(1 - p) * 0.22}em)`,
                filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
              }}
            >
              {w.text}
            </span>
            {w.breakAfter && <span style={{ flexBasis: "100%", height: 0 }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Headline revealed word by word with a fixed stagger. */
export const Headline: React.FC<{
  text: string;
  delay?: number;
  size: number;
  stagger?: number;
  align?: "left" | "center";
  maxWidth?: number;
}> = ({ text, delay = 0, size, stagger = 3, align = "left", maxWidth }) => (
  <KineticWords
    words={text.split(" ").map((t, i) => ({ text: t, at: delay + i * stagger }))}
    size={size}
    align={align}
    maxWidth={maxWidth}
    lineHeight={1.04}
  />
);
