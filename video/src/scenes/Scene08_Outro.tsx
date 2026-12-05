import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { FoxMark } from "../components/FoxMark";
import { KineticWords } from "../components/Kinetic";
import { EASE_IN_OUT, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, clipWords, local } from "../cues";

/** 2116–2250f. Snap to void: mark, wordmark, URL, "Your mission starts now.", CTA. */
export const Scene08_Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();

  const draw = lerp(frame, [0, 16], [0, 1], EASE_IN_OUT);
  const glow = lerp(frame, [12, 20, 60], [0, 26, 10]);
  const word = enterAt(frame, fps, 8, 16);
  const url = enterAt(frame, fps, 16, 16);
  const ctaAt = local("outro", CUES.cta) - 4;
  const cta = enterAt(frame, fps, ctaAt, 16);
  const sweep = lerp(frame, [ctaAt + 6, ctaAt + 36], [-30, 130]);
  const words = clipWords("n20");
  const fallback = [2124, 2134, 2146, 2160];
  const line = ["Your", "mission", "starts", "now."].map((text, i) => ({ text, at: local("outro", words[i]?.start ?? fallback[i]) }));

  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: vertical ? -120 : -20 }}>
        <FoxMark height={vertical ? 170 : 140} progress={draw} strokeWidth={5} glow={glow} />
        <div
          style={{
            marginTop: vertical ? 56 : 46,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: vertical ? 60 : 56,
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
        <div
          style={{
            marginTop: vertical ? 26 : 22,
            fontFamily: MONO,
            fontSize: vertical ? 28 : 24,
            letterSpacing: "0.12em",
            color: C.muted,
            opacity: url,
          }}
        >
          redfoxdynamics.tech
        </div>
        <div style={{ marginTop: vertical ? 64 : 50 }}>
          <KineticWords words={line} size={vertical ? 58 : 48} weight={600} />
        </div>
        <div
          style={{
            marginTop: vertical ? 40 : 32,
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: vertical ? "22px 40px" : "18px 34px",
            borderRadius: 999,
            border: `1px solid ${alpha(C.accent, 0.6)}`,
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: vertical ? 32 : 26,
            letterSpacing: "-0.01em",
            color: C.fg,
            opacity: cta,
            transform: `translateY(${(1 - cta) * 14}px) scale(${0.96 + 0.04 * cta})`,
            boxShadow: `0 0 40px ${alpha(C.accent, 0.12 * cta)}`,
          }}
        >
          Request Sandbox Access
          <span style={{ color: C.accent, transform: `translateX(${lerp(frame, [ctaAt + 10, ctaAt + 22], [-6, 0])}px)` }}>→</span>
          <span
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${sweep}%`,
              width: "24%",
              background: `linear-gradient(90deg, transparent, ${alpha("#FFFFFF", 0.07)}, transparent)`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
