import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { END_AT, FLARE_AT, cut } from "./edit";
import manifest from "./film.manifest.json";
import { TOTAL_FRAMES, VO, g } from "./timeline";

/*
 * AUDIO MAP — all frames are global at 24fps and come from the cut list and the narration.
 *
 * VOICE   A stock ElevenLabs narrator, one clip per line (fog-of-war/film.spec.json).
 * SCORE   ElevenLabs music composed to the scene lengths: bleak, nearly silent before the flare,
 *         a march for the company, a resolve at dawn. Ducked under every line.
 * BEDS    Rain and wind under the first act. They stop when the flare goes up.
 * SFX     One sound per picture: the lamp, the flare, paper, the seal, hooves, the telegraph, birds.
 */

type SfxId = keyof typeof manifest.sfx;
type Hit = { at: number; id: SfxId; volume: number; duration?: number; fade?: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const company = cut("company").from;

// The film's own effects are levelled by the audio script (see "level" in the spec: beds near -25 LUFS,
// events near the voice), so these volumes are small trims. The launch film's effects are as they came.
const HITS: Hit[] = [
  // ── I. Blind ──────────────────────────────────────────────────────
  { at: 0, id: "rain", volume: 0.7, duration: FLARE_AT + 10, fade: 30 },
  { at: cut("runner").from - 4, id: "wind", volume: 0.6, duration: FLARE_AT - cut("runner").from + 8, fade: 24 },
  { at: cut("lamp").from + 8, id: "lamp", volume: 0.6 },
  // ── II. Signal ────────────────────────────────────────────────────
  { at: FLARE_AT - 2, id: "flare", volume: 0.9 },
  { at: company, id: "boom", volume: 0.45 },
  { at: company + 2, id: "shimmer", volume: 0.25 },
  // ── III. The company ──────────────────────────────────────────────
  { at: cut("scouts").from - 3, id: "whoosh", volume: 0.22 },
  { at: cut("map-lift").from + 18, id: "ping", volume: 0.2 },
  { at: cut("map-lift").from + 52, id: "ping", volume: 0.2 },
  { at: cut("intel").from + 10, id: "paper", volume: 0.6 },
  { at: g("d1", "order", 0, "end") + 4, id: "seal", volume: 0.8 },
  { at: cut("riders").from + 6, id: "hooves", volume: 0.65, fade: 16 },
  { at: cut("signal-room").from + 4, id: "morse", volume: 0.55, duration: cut("signal-room").to - cut("signal-room").from, fade: 14 },
  // ── IV. Dawn ──────────────────────────────────────────────────────
  { at: cut("dawn").from, id: "birds", volume: 0.65, fade: 30 },
  { at: END_AT + 2, id: "shimmer", volume: 0.25 },
];

/** The held breath: the score all but stops after "It was the fog." and returns with the flare. */
const HUSH_FROM = g("b4", undefined, 0, "end");

/** 1 while any narration line is being spoken (short attack and release), else 0. */
function speaking(frame: number) {
  let v = 0;
  for (const c of Object.values(VO)) {
    const a = c.startFrame + c.speechStart;
    const b = c.startFrame + c.speechEnd;
    if (frame < a - 8 || frame > b + 18) continue;
    v = Math.max(v, interpolate(frame, [a - 6, a, b + 3, b + 16], [0, 1, 1, 0], clamp));
  }
  return v;
}

const MUSIC_FULL = 0.55;
const MUSIC_DUCKED = 0.2;

export const FogAudio: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 16, TOTAL_FRAMES - 40, TOTAL_FRAMES - 3], [0, 1, 1, 0], clamp);
  const hush = interpolate(frame, [HUSH_FROM, HUSH_FROM + 14, FLARE_AT - 4, FLARE_AT + 4], [1, 0.3, 0.3, 1], clamp);
  const musicVolume = (MUSIC_FULL - (MUSIC_FULL - MUSIC_DUCKED) * speaking(frame)) * fade * hush;
  const music = (manifest as { music: { file: string } | null }).music;
  const sfx = manifest.sfx as Record<string, { file: string; durationFrames: number }>;
  return (
    <>
      {music && <Audio name="Score" src={staticFile(music.file)} volume={musicVolume} />}
      {Object.entries(VO).map(([id, c]) => (
        <Audio key={id} name={`VO ${id}`} from={c.startFrame} src={staticFile(c.file)} volume={1} />
      ))}
      {HITS.filter((h) => sfx[h.id]).map((h, i) => {
        const length = Math.min(h.duration ?? sfx[h.id].durationFrames, sfx[h.id].durationFrames);
        const out = h.fade ?? 0;
        // Beds fade in and out; one-shots just play.
        const volume = out > 0 ? h.volume * interpolate(frame - h.at, [0, 10, length - out, length], [0, 1, 1, 0], clamp) : h.volume;
        return <Audio key={i} name={`SFX ${h.id} @${h.at}`} from={h.at} durationInFrames={length} src={staticFile(sfx[h.id].file)} volume={volume} />;
      })}
    </>
  );
};
