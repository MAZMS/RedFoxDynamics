import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO, SANS } from "../../fonts";
import { C } from "../../theme";
import { FoxMark } from "../../components/FoxMark";
import { KineticWords } from "../../components/Kinetic";
import { EASE_IN_OUT, enterAt, lerp } from "../../components/anim";
import { useLayout } from "../../components/layout";

/** What Redfox is, in the site's own words (lib/site.ts). */
export const TAGLINE = "Find, research and email your next B2B customers.";

/**
 * The last thing on screen: the real mark, the name, the tagline and where to go. Frames are local to
 * the card. `nameAt` is when the name lands, `words` are the tagline's words with the frame each
 * appears on (spoken or simply staggered), and `moreAt` brings in the address.
 */
export const EndCard: React.FC<{ nameAt: number; words: { text: string; at: number }[]; moreAt: number }> = ({ nameAt, words, moreAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const draw = lerp(frame, [2, 20], [0, 1], EASE_IN_OUT);
  const glow = lerp(frame, [14, 24, 70], [0, 24, 8]);
  const word = enterAt(frame, fps, nameAt, 14);
  const more = enterAt(frame, fps, moreAt, 14);
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: vertical ? -120 : -10 }}>
        <FoxMark height={vertical ? 170 : 132} progress={draw} strokeWidth={5} glow={glow} />
        <div
          style={{
            marginTop: vertical ? 56 : 44,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: vertical ? 60 : 54,
            letterSpacing: "0.26em",
            marginRight: "-0.26em",
            color: C.fg,
            opacity: word,
            transform: `translateY(${(1 - word) * 12}px)`,
            whiteSpace: "nowrap",
          }}
        >
          REDFOX <span style={{ color: C.muted }}>DYNAMICS</span>
        </div>
        <div style={{ marginTop: vertical ? 64 : 48 }}>
          <KineticWords words={words} size={vertical ? 62 : 52} weight={600} maxWidth={vertical ? 900 : 1300} lineHeight={1.12} />
        </div>
        <div
          style={{
            marginTop: vertical ? 60 : 46,
            display: "flex",
            flexDirection: vertical ? "column" : "row",
            alignItems: "center",
            gap: vertical ? 18 : 28,
            fontFamily: MONO,
            fontSize: vertical ? 28 : 24,
            letterSpacing: "0.12em",
            color: C.muted,
            opacity: more,
            transform: `translateY(${(1 - more) * 10}px)`,
          }}
        >
          <span style={{ color: C.fg }}>redfoxdynamics.tech</span>
          {!vertical && <span style={{ width: 1, height: 18, background: C.lineStrong }} />}
          <span>14 days free · No card</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
