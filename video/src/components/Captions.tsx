import React from "react";
import { useCurrentFrame } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { VO } from "../cues";
import { lerp } from "./anim";
import { useLayout } from "./layout";

/**
 * Word-by-word captions for sound-off viewing (most social video plays muted).
 * Narrator lines render as clean subtitles; mission-control lines render as a radio transcript.
 * Lines marked "caption": false in audio.spec.json are carried by on-screen typography instead.
 */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const active = Object.values(VO).find(
    (c) => c.caption && frame >= c.startFrame + c.speechStart - 2 && frame <= c.startFrame + c.speechEnd + 16,
  );
  if (!active) return null;
  const a = active.startFrame + active.speechStart - 2;
  const b = active.startFrame + active.speechEnd + 16;
  const o = lerp(frame, [a, a + 4, b - 5, b], [0, 1, 1, 0]);
  const isAi = active.voice === "ai";
  const words = active.words.filter((w) => active.startFrame + w.start <= frame + 1);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        ...(vertical ? { top: 1408 } : { bottom: 52 }),
        display: "flex",
        justifyContent: "center",
        opacity: o,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: vertical ? 960 : 1500,
          padding: vertical ? "16px 26px" : "12px 24px",
          borderRadius: 12,
          background: alpha(C.bg, 0.78),
          border: `1px solid ${isAi ? alpha(C.accent, 0.35) : C.line}`,
          textAlign: "center",
        }}
      >
        {isAi && (
          <div style={{ fontFamily: MONO, fontSize: vertical ? 17 : 14, letterSpacing: "0.22em", color: C.accent, marginBottom: 6 }}>
            ◉ MISSION CONTROL
          </div>
        )}
        <div
          style={{
            fontFamily: isAi ? MONO : SANS,
            fontWeight: isAi ? 500 : 600,
            fontSize: isAi ? (vertical ? 38 : 30) : vertical ? 48 : 40,
            letterSpacing: isAi ? "0.02em" : "-0.01em",
            lineHeight: 1.25,
            color: C.fg,
            minHeight: "1.25em",
          }}
        >
          {words.map((w, i) => {
            const age = frame - (active.startFrame + w.start);
            return (
              <span key={i} style={{ opacity: lerp(age, [-1, 2], [0.2, 1]), color: i === words.length - 1 && age < 8 ? C.fg : "#D6D6DB" }}>
                {(isAi ? w.text.toUpperCase() : w.text) + " "}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
