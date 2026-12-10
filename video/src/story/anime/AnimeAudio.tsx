import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { FPS, STORY } from "./timeline";

/*
 * AUDIO MAP — the original film's sound, unchanged: Z's narration, one clip per line, and the score
 * composed to the scene lengths (it drops out on the scam and hits on "the army is real"). All frames
 * are this cut's 24 a second.
 *
 * The original's effects were tied to its graphics (stamps, ticks, cards). This cut keeps only the
 * few that mark a beat of the story.
 */

const { g, vo, sfx, music, total } = STORY;
type Hit = { at: number; id: string; volume: number };
const hookAt = (i: number) => Math.round(((4 + i * 13) * FPS) / 30);

const HITS: Hit[] = [
  // The six opening numbers, then the dream.
  ...[0, 1, 2, 3, 4].map((i) => ({ at: hookAt(i), id: "stamp", volume: 0.5 })),
  { at: hookAt(5), id: "impact", volume: 0.6 },
  { at: g("d2", "best"), id: "bell", volume: 0.3 },
  { at: g("d3", "mark"), id: "bell", volume: 0.35 },
  { at: g("d4", "wake"), id: "impact", volume: 0.5 },
  { at: g("d4", undefined, 0, "end") + 13, id: "boom", volume: 0.5 },
  // The first money earned, and the money lost.
  { at: g("p4", "earned"), id: "coin", volume: 0.5 },
  { at: g("l5", "scam"), id: "impact", volume: 0.6 },
  { at: g("l5", "scam"), id: "glitch", volume: 0.4 },
  // Keph, Redfox, the mark, the army.
  { at: g("t5", "Keph"), id: "shimmer", volume: 0.35 },
  { at: g("r4", "Redfox") - 2, id: "hit", volume: 0.45 },
  { at: g("r5", "logo"), id: "hit", volume: 0.65 },
  { at: g("r5", "logo"), id: "shockwave", volume: 0.45 },
  { at: g("r6", "real"), id: "boom", volume: 0.6 },
  { at: g("r6", "real"), id: "shockwave", volume: 0.5 },
  // Z.
  { at: g("c2", "Z"), id: "boom", volume: 0.5 },
  { at: g("c6", "mine"), id: "hit", volume: 0.45 },
  { at: g("c6", "mine"), id: "shimmer", volume: 0.4 },
  { at: g("c7", "promise") - 3, id: "bell", volume: 0.4 },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 1 while any narration line is being spoken (short attack and release), else 0. */
function speaking(frame: number) {
  let v = 0;
  for (const c of Object.values(vo)) {
    const a = c.startFrame + c.speechStart;
    const b = c.startFrame + c.speechEnd;
    if (frame < a - 8 || frame > b + 18) continue;
    v = Math.max(v, interpolate(frame, [a - 6, a, b + 3, b + 16], [0, 1, 1, 0], clamp));
  }
  return v;
}

const MUSIC_FULL = 0.52;
const MUSIC_DUCKED = 0.17;

export const AnimeAudio: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 16, total - 56, total - 3], [0, 1, 1, 0], clamp);
  // The finale is allowed to be loud: the score stays up under "the army is real".
  const finale = interpolate(frame, [g("r6", "the", 1) - 5, g("r6", "the", 1), g("r7") - 32, g("r7") - 8], [0, 0.12, 0.12, 0], clamp);
  const volume = (MUSIC_FULL - (MUSIC_FULL - MUSIC_DUCKED) * speaking(frame) + finale) * fade;
  return (
    <>
      {music && <Audio name="Score" src={staticFile(music.file)} volume={volume} />}
      {Object.entries(vo).map(([id, c]) => (
        <Audio key={id} name={`VO ${id}`} from={c.startFrame} src={staticFile(c.file)} volume={1} />
      ))}
      {HITS.filter((h) => h.at >= 0 && sfx[h.id]).map((h, i) => (
        <Audio key={i} name={`SFX ${h.id} @${h.at}`} from={h.at} durationInFrames={sfx[h.id].durationFrames} src={staticFile(sfx[h.id].file)} volume={h.volume} />
      ))}
    </>
  );
};
