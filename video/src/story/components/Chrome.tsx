import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MONO } from "../../fonts";
import { alpha } from "../../theme";
import { lerp } from "../../components/anim";
import { useLayout } from "../../components/layout";
import { S } from "../theme";
import { SCENES, SCENE_IDS, TOTAL_FRAMES, type SceneId } from "../timeline";

const CHAPTERS: Record<SceneId, string> = {
  dream: "",
  kid: "01 · The new kid",
  peso: "02 · The first peso",
  lockdown: "03 · Lockdown",
  allowance: "04 · Lunch money",
  turn: "05 · The turn",
  army: "06 · The army",
  close: "07 · Z",
};

/** Chapter title and a progress line, so a viewer always knows where they are in the story. */
export const Chrome: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical, width } = useLayout();
  const id = [...SCENE_IDS].reverse().find((s) => frame >= SCENES[s].from) ?? "dream";
  if (!CHAPTERS[id]) return null;
  const sc = SCENES[id];
  const o = lerp(frame, [sc.from + 4, sc.from + 16, TOTAL_FRAMES - 100, TOTAL_FRAMES - 84], [0, 1, 1, 0]);
  const x = vertical ? 60 : 64;
  const y = vertical ? 216 : 50;
  const barW = width - x * 2;
  const start = SCENES.kid.from;
  const progress = (frame - start) / (TOTAL_FRAMES - start);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
      <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: vertical ? 24 : 22, letterSpacing: "0.2em", textTransform: "uppercase", color: S.fg }}>
        <span style={{ color: S.gold, fontWeight: 700 }}>Z</span>
        <span style={{ width: 1, height: 16, background: S.lineStrong }} />
        <span style={{ opacity: lerp(frame, [sc.from + 6, sc.from + 18], [0, 1]) }}>{CHAPTERS[id]}</span>
      </div>
      <div style={{ position: "absolute", left: x, top: y + (vertical ? 44 : 40), width: barW, height: 2, background: alpha(S.fg, 0.08) }}>
        <div style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%`, height: 2, background: S.gold, boxShadow: `0 0 10px ${alpha(S.gold, 0.6)}` }} />
        {SCENE_IDS.slice(2).map((s) => (
          <div key={s} style={{ position: "absolute", left: ((SCENES[s].from - start) / (TOTAL_FRAMES - start)) * barW, top: -3, width: 1, height: 8, background: alpha(S.fg, 0.25) }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
