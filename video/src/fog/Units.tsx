import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO, SANS } from "../fonts";
import { C } from "../theme";
import { PulseDot } from "../components/PulseDot";
import { enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { StoryCaptions } from "../story/components/StoryCaptions";
import { EndCard, TAGLINE } from "./components/EndCard";
import { Shot } from "./components/Shot";
import { type Cut, PLAY_TALL, UNITS, type Unit, makeCuts } from "./edit";
import film from "./film.manifest.json";
import { UnitPill, Vignette } from "./Fog";
import manifest from "./units.manifest.json";

/*
 * The four unit shorts: Recon, Intel, Dispatch, Signals. About 15 seconds each, made for vertical.
 * Each is one step of the product: a title card, that unit's shots from the film, the end card.
 *
 * All four share one narration file set and one score (fog-of-war/units.spec.json, one scene per
 * short), laid out on one timeline. Each short takes its own scene out of that timeline: every frame
 * below is local to the short, and the score is started at the scene's place in the shared file.
 */

type Line = { file: string; scene: Unit["scene"]; caption: boolean; startFrame: number; speechStart: number; speechEnd: number; words: { text: string; start: number; end: number }[] };
const SCENE = manifest.scenes as Record<Unit["scene"], { from: number; duration: number }>;
/** Every narration line, with its start counted from the beginning of its own short. */
const VO = Object.fromEntries(
  Object.entries(manifest.vo as unknown as Record<string, Line>).map(([id, l]) => [id, { ...l, startFrame: l.startFrame - SCENE[l.scene].from }]),
) as Record<string, Line>;
const KEY: Record<Unit["scene"], string> = { recon: "r", intel: "i", dispatch: "d", signals: "g" };

/** Frame in its short where a line starts or ends being spoken. */
function at(line: string, edge: "start" | "end" = "start"): number {
  const l = VO[line];
  if (!l) throw new Error(`Unknown line "${line}" in the unit shorts`);
  return l.startFrame + (edge === "start" ? l.speechStart : l.speechEnd);
}

type SfxId = keyof typeof film.sfx;
type Hit = { at: number; id: SfxId; volume: number; duration?: number };

function plan(unit: Unit) {
  const k = KEY[unit.scene];
  const scene = SCENE[unit.scene];
  const end = scene.duration;
  /** The title card holds while the unit is named; the end card arrives just before "Redfox." */
  const titleEnd = at(`${k}2`) - 8;
  const endAt = at(`${k}4`) - 10;
  const points: [string, number][] =
    unit.scene === "recon"
      ? [["scouts", titleEnd], ["map-lift", at("r3") - 6]]
      : unit.scene === "intel"
        ? [["intel", titleEnd]]
        : unit.scene === "dispatch"
          ? [["order", titleEnd], ["riders", at("d3") - 6]]
          : [["signal-room", titleEnd]];
  // A shot may run a little slow here to cover its lines. The shorts are made vertical, so they play
  // the vertical takes: the seal shot starts as the stamp comes down, and the signal room skips its
  // first moment. (The same values stand in for a wide render, which nothing asks for.)
  const playback = { ...PLAY_TALL, order: { start: 4.6 }, "signal-room": { start: 0.6 } };
  const cuts = makeCuts(points, endAt, { stretch: true, play: playback, tall: playback });
  const first = (shot: string) => cuts.find((c) => c.shot === shot)?.from ?? titleEnd;
  const own: Hit[] =
    unit.scene === "recon"
      ? [{ at: first("map-lift") + 60, id: "ping", volume: 0.2 }, { at: first("map-lift") + 96, id: "ping", volume: 0.2 }]
      : unit.scene === "intel"
        ? [{ at: titleEnd + 12, id: "paper", volume: 0.6 }]
        : unit.scene === "dispatch"
          ? [{ at: titleEnd + 5, id: "seal", volume: 0.8 }, { at: first("riders") + 6, id: "hooves", volume: 0.6 }]
          : [{ at: titleEnd + 6, id: "morse", volume: 0.5, duration: endAt - titleEnd - 6 }];
  const hits: Hit[] = [{ at: 2, id: "boom", volume: 0.4 }, { at: titleEnd - 3, id: "whoosh", volume: 0.22 }, ...own, { at: endAt + 2, id: "shimmer", volume: 0.25 }];
  const lines = Object.fromEntries(Object.entries(VO).filter(([, l]) => l.scene === unit.scene));
  return { scene, end, titleEnd, endAt, cuts, hits, lines };
}

const PLANS = Object.fromEntries(UNITS.map((u) => [u.scene, plan(u)])) as Record<Unit["scene"], ReturnType<typeof plan>>;

/** "UNIT 01 / RECON / STEP 1 OF 4 · FIND". Frames are local to the card. */
const TitleCard: React.FC<{ unit: Unit }> = ({ unit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const a = enterAt(frame, fps, 2, 12);
  const b = enterAt(frame, fps, 7, 14);
  const c = enterAt(frame, fps, 16, 14);
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: vertical ? -140 : 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: MONO, fontSize: vertical ? 34 : 28, letterSpacing: "0.3em", color: C.muted, opacity: a }}>
          <PulseDot size={vertical ? 14 : 12} />
          <span>UNIT {unit.n}</span>
        </div>
        <div style={{ marginTop: vertical ? 40 : 28, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 160 : 150, letterSpacing: "-0.04em", lineHeight: 1, color: C.fg, opacity: b, transform: `translateY(${(1 - b) * 18}px)` }}>{unit.unit}</div>
        <div style={{ marginTop: vertical ? 48 : 36, width: 120 * c, height: 1, background: C.lineStrong }} />
        <div style={{ marginTop: vertical ? 40 : 30, fontFamily: MONO, fontSize: vertical ? 30 : 24, letterSpacing: "0.24em", color: C.muted, opacity: c }}>
          STEP {Number(unit.n)} OF 4 · <span style={{ color: C.fg }}>{unit.step}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const UnitAudio: React.FC<{ unit: Unit }> = ({ unit }) => {
  const frame = useCurrentFrame();
  const p = PLANS[unit.scene];
  const lines = Object.entries(p.lines);
  let speaking = 0;
  for (const [, l] of lines) {
    const a = l.startFrame + l.speechStart;
    const b = l.startFrame + l.speechEnd;
    speaking = Math.max(speaking, interpolate(frame, [a - 6, a, b + 3, b + 16], [0, 1, 1, 0], clamp));
  }
  const fade = interpolate(frame, [0, 8, p.end - 16, p.end - 2], [0, 1, 1, 0], clamp);
  const music = (manifest as { music: { file: string } | null }).music;
  const sfx = film.sfx as Record<string, { file: string; durationFrames: number }>;
  return (
    <>
      {/* The score is one file for all four shorts; this short starts it at its own scene. */}
      {music && <Audio name="Score" src={staticFile(music.file)} trimBefore={p.scene.from} volume={(0.5 - 0.3 * speaking) * fade} />}
      {lines.map(([id, l]) => (
        <Audio key={id} name={`VO ${id}`} from={l.startFrame} src={staticFile(l.file)} volume={1} />
      ))}
      {p.hits
        .filter((h) => sfx[h.id])
        .map((h, i) => (
          <Audio key={i} name={`SFX ${h.id} @${h.at}`} from={h.at} durationInFrames={Math.min(h.duration ?? sfx[h.id].durationFrames, sfx[h.id].durationFrames)} src={staticFile(sfx[h.id].file)} volume={h.volume} />
        ))}
    </>
  );
};

const short = (scene: Unit["scene"]): React.FC => {
  const unit = UNITS.find((u) => u.scene === scene)!;
  const p = PLANS[scene];
  const nameAt = at(`${KEY[scene]}4`) - p.endAt - 2;
  const Short: React.FC = () => {
    const frame = useCurrentFrame();
    const black = Math.max(lerp(frame, [p.titleEnd, p.titleEnd + 7], [1, 0]), lerp(frame, [p.endAt - 8, p.endAt], [0, 1]));
    return (
      <AbsoluteFill style={{ background: C.bg, fontFamily: SANS, color: C.fg, overflow: "hidden" }}>
        {p.cuts.map((c: Cut) => (
          <Sequence key={c.shot} name={c.shot} from={c.from} durationInFrames={c.to - c.from}>
            <Shot cut={c} />
          </Sequence>
        ))}
        <Vignette />
        {frame >= p.titleEnd && black > 0 && <AbsoluteFill style={{ background: C.bg, opacity: black, pointerEvents: "none" }} />}
        <Sequence name="Title" durationInFrames={p.titleEnd}>
          <TitleCard unit={unit} />
        </Sequence>
        <UnitPill unit={unit} from={p.titleEnd + 6} duration={p.endAt - p.titleEnd - 6} />
        <Sequence name="End card" from={p.endAt} durationInFrames={p.end - p.endAt}>
          <EndCard nameAt={nameAt} words={TAGLINE.split(" ").map((text, i) => ({ text, at: nameAt + 16 + i * 3 }))} moreAt={nameAt + 16 + 8 * 3 + 10} />
        </Sequence>
        {/* Captions stop with the picture, so a line's tail never sits on the end card. */}
        <Sequence name="Captions" durationInFrames={p.endAt - 4} layout="none">
          <StoryCaptions vo={p.lines} accent={C.fg} />
        </Sequence>
        <UnitAudio unit={unit} />
      </AbsoluteFill>
    );
  };
  return Short;
};

/** 1080x1920, one per unit. */
export const FogUnitRecon = short("recon");
export const FogUnitIntel = short("intel");
export const FogUnitDispatch = short("dispatch");
export const FogUnitSignals = short("signals");
export const UNIT_FRAMES: Record<Unit["scene"], number> = { recon: SCENE.recon.duration, intel: SCENE.intel.duration, dispatch: SCENE.dispatch.duration, signals: SCENE.signals.duration };
