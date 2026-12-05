import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { MONO, SANS } from "../fonts";
import { Background } from "../components/Background";
import { FoxMark } from "../components/FoxMark";
import { EASE_IN_OUT, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

const TAG = "SIGNAL-FIRST GTM INTELLIGENCE";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>-_#";

/** Decodes text left to right from random glyphs, like a readout locking on. */
function decode(text: string, frame: number, start: number, perFrame = 1.6) {
  const solved = Math.floor((frame - start) * perFrame);
  if (solved < 0) return "";
  return text
    .split("")
    .map((ch, i) => {
      if (ch === " " || i < solved) return ch;
      if (i > solved + 6) return "";
      return GLYPHS[Math.floor(random(`g-${i}-${Math.floor(frame / 2)}`) * GLYPHS.length)];
    })
    .join("");
}

/** 240–480f. The chevron draws itself, the wordmark tracks in, the tag decodes. */
export const Scene02_Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();

  const draw = lerp(frame, [4, 56], [0, 1], EASE_IN_OUT);
  const glow = lerp(frame, [52, 64, 110], [0, 34, 12]);
  const wordAt = local("reveal", CUES.wordmark);
  const tagAt = local("reveal", CUES.tagline);
  const w = enterAt(frame, fps, wordAt - 4, 34);
  const t = enterAt(frame, fps, tagAt - 4, 20);
  const push = lerp(frame, [0, 240], [1, 1.045]);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${push})` }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <FoxMark height={vertical ? 250 : 210} progress={draw} strokeWidth={4.5} glow={glow} />
          <div
            style={{
              marginTop: vertical ? 72 : 60,
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: vertical ? 64 : 68,
              letterSpacing: `${0.7 - 0.44 * w}em`,
              marginRight: `${-(0.7 - 0.44 * w)}em`,
              opacity: w,
              filter: w < 1 ? `blur(${(1 - w) * 12}px)` : undefined,
              whiteSpace: "nowrap",
              color: C.fg,
            }}
          >
            REDFOX <span style={{ color: C.muted }}>DYNAMICS</span>
          </div>
          <div
            style={{
              marginTop: vertical ? 34 : 30,
              display: "flex",
              alignItems: "center",
              gap: 22,
              opacity: t,
            }}
          >
            <span style={{ width: 64 * t, height: 1, background: C.line }} />
            <span
              style={{
                fontFamily: MONO,
                fontSize: vertical ? 24 : 22,
                letterSpacing: "0.32em",
                color: C.muted,
                minWidth: vertical ? 690 : 640,
                textAlign: "center",
              }}
            >
              {decode(TAG, frame, tagAt)}
            </span>
            <span style={{ width: 64 * t, height: 1, background: C.line }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
