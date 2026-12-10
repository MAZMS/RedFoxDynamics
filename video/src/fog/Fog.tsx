import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../fonts";
import { C, alpha } from "../theme";
import { PulseDot } from "../components/PulseDot";
import { EASE_IN_OUT, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { StoryCaptions } from "../story/components/StoryCaptions";
import { EndCard } from "./components/EndCard";
import { Shot } from "./components/Shot";
import { CUTS, END_AT, FLARE_AT, UNITS, type Unit } from "./edit";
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

/**
 * Names the unit on screen and the product step it stands for, from `from` for `duration` frames.
 * Only the company gets the ember dot.
 */
export const UnitPill: React.FC<{ unit: Unit; from: number; duration: number }> = ({ unit, from, duration }) => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const t = frame - from;
  if (t < 0 || t >= duration) return null;
  const o = lerp(t, [0, 8, duration - 8, duration], [0, 1, 1, 0]);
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

/** A soft vignette over every generated shot. */
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)", pointerEvents: "none" }} />
);

/** Light over the whole picture: in from black, a held breath of dark before the flare, out to the end card. */
const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  const black = Math.max(lerp(frame, [0, 22], [1, 0]), lerp(frame, [FLARE_AT - 16, FLARE_AT - 2, FLARE_AT + 12], [0, 0.9, 0]), lerp(frame, [END_AT - 12, END_AT], [0, 1]));
  return (
    <>
      <Vignette />
      {black > 0 && <AbsoluteFill style={{ background: C.bg, opacity: black, pointerEvents: "none" }} />}
    </>
  );
};

// The end card sets the tagline word by word as the narrator says it.
const line = VO.w2;
const [name, ...tagline] = line.words;
const onCard = (f: number) => line.startFrame + f - END_AT;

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
    {UNITS.map((u) => {
      const s = SCENES[u.scene as SceneId];
      return <UnitPill key={u.scene} unit={u} from={s.from + 4} duration={s.duration} />;
    })}
    <Sequence name="End card" from={END_AT} durationInFrames={TOTAL_FRAMES - END_AT}>
      <EndCard nameAt={onCard(name.start) - 2} words={tagline.map((w) => ({ text: w.text, at: onCard(w.start) }))} moreAt={onCard(line.speechEnd) + 6} />
    </Sequence>
    <StoryCaptions vo={VO} accent={C.fg} />
    <FogAudio />
  </AbsoluteFill>
);
