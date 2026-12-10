import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO, SANS } from "../fonts";
import { C, alpha } from "../theme";
import { FoxMark } from "../components/FoxMark";
import { KineticWords } from "../components/Kinetic";
import { PulseDot } from "../components/PulseDot";
import { EASE_IN_OUT, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { StoryCaptions } from "../story/components/StoryCaptions";
import { Shot } from "./components/Shot";
import { CUTS, END_AT, FLARE_AT, UNITS } from "./edit";
import { FogAudio } from "./FogAudio";
import { SCENES, type SceneId, TOTAL_FRAMES, VO } from "./timeline";

/*
 * "Fog of War": what Redfox does, told as a war story. A commander fights blind in fog; the Redfox
 * company arrives; four units do the four steps of the product. Script: fog-of-war/SCRIPT.md.
 *
 * The picture is generated clips (components/Shot.tsx) cut to the narration (edit.ts). Everything
 * written on screen is set here, in the film's own type: the unit labels, the captions, the end card.
 */

/** The film's name, shown small while the first shot settles. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const o = lerp(frame, [10, 26, 84, 100], [0, 1, 1, 0]);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: vertical ? 60 : 64, top: vertical ? 216 : 50, opacity: o, fontFamily: MONO, fontSize: vertical ? 24 : 22, letterSpacing: "0.3em", color: C.fg, textShadow: `0 2px 18px ${alpha(C.bg, 0.9)}` }}>
      FOG OF WAR
    </div>
  );
};

/** Names the unit on screen and the product step it stands for. Only the company gets the ember dot. */
const UnitLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const unit = UNITS.find((u) => {
    const s = SCENES[u.scene as SceneId];
    return frame >= s.from + 4 && frame < s.from + s.duration + 4;
  });
  if (!unit) return null;
  const s = SCENES[unit.scene as SceneId];
  const t = frame - (s.from + 4);
  const o = lerp(t, [0, 8, s.duration - 8, s.duration], [0, 1, 1, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 60 : 64,
        top: vertical ? 216 : 50,
        display: "flex",
        alignItems: "center",
        gap: vertical ? 18 : 16,
        padding: vertical ? "16px 24px" : "13px 20px",
        borderRadius: 999,
        background: alpha(C.bg, 0.72),
        border: `1px solid ${C.line}`,
        fontFamily: MONO,
        fontSize: vertical ? 26 : 22,
        letterSpacing: "0.2em",
        color: C.fg,
        opacity: o,
        transform: `translateX(${(1 - lerp(t, [0, 10], [0, 1], EASE_IN_OUT)) * -14}px)`,
      }}
    >
      <PulseDot size={vertical ? 12 : 10} />
      <span style={{ color: C.muted }}>{unit.n}</span>
      <span>{unit.unit}</span>
      <span style={{ width: 1, height: 16, background: C.lineStrong }} />
      <span style={{ color: C.muted }}>{unit.step}</span>
    </div>
  );
};

/** Light over the whole picture: in from black, a held breath of dark before the flare, a soft vignette. */
const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  const black = Math.max(lerp(frame, [0, 22], [1, 0]), lerp(frame, [FLARE_AT - 16, FLARE_AT - 2, FLARE_AT + 12], [0, 0.9, 0]), lerp(frame, [END_AT - 12, END_AT], [0, 1]));
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)", pointerEvents: "none" }} />
      {black > 0 && <AbsoluteFill style={{ background: C.bg, opacity: black, pointerEvents: "none" }} />}
    </>
  );
};

/** The real mark, the tagline word by word as it is spoken, and where to go. Frames are local. */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const line = VO.w2;
  const local = (f: number) => line.startFrame + f - END_AT;
  const [name, ...rest] = line.words;
  const said = local(line.speechEnd);

  const draw = lerp(frame, [2, 20], [0, 1], EASE_IN_OUT);
  const glow = lerp(frame, [14, 24, 70], [0, 24, 8]);
  const word = enterAt(frame, fps, local(name.start) - 2, 14);
  const more = enterAt(frame, fps, said + 6, 14);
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
          <KineticWords words={rest.map((w) => ({ text: w.text, at: local(w.start) }))} size={vertical ? 62 : 52} weight={600} maxWidth={vertical ? 900 : 1300} lineHeight={1.12} />
        </div>
        <div style={{ marginTop: vertical ? 60 : 46, display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", gap: vertical ? 18 : 28, fontFamily: MONO, fontSize: vertical ? 28 : 24, letterSpacing: "0.12em", color: C.muted, opacity: more, transform: `translateY(${(1 - more) * 10}px)` }}>
          <span style={{ color: C.fg }}>redfoxdynamics.tech</span>
          {!vertical && <span style={{ width: 1, height: 18, background: C.lineStrong }} />}
          <span>14 days free · No card</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** The film. 1920x1080 (FogOfWar) and 1080x1920 (FogOfWarVertical). */
export const FogOfWar: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: SANS, color: C.fg, overflow: "hidden" }}>
    {CUTS.map((c) => (
      <Sequence key={c.shot} name={c.shot} from={c.from} durationInFrames={c.to - c.from}>
        <Shot cut={c} />
      </Sequence>
    ))}
    <Grade />
    <Title />
    <UnitLabel />
    <Sequence name="End card" from={END_AT} durationInFrames={TOTAL_FRAMES - END_AT}>
      <EndCard />
    </Sequence>
    <StoryCaptions vo={VO} accent={C.fg} />
    <FogAudio />
  </AbsoluteFill>
);
