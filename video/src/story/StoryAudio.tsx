import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import manifest from "./manifest.json";
import { S } from "./theme";
import { TOTAL_FRAMES, VO, g } from "./timeline";

/*
 * AUDIO MAP — all frames are GLOBAL @ 30fps, read from the narration's word timestamps (timeline.ts).
 *
 * VOICE   Z's cloned voice (ElevenLabs eleven_v4), one clip per line, levelled and paced by
 *         scripts/generate-story-audio.mjs.
 * SCORE   ElevenLabs music, composed section by section to the real scene lengths (see
 *         founder-story/story.spec.json): it drops out on the scam and hits on "the army is real".
 *         Ducked under every line.
 * SFX     HITS below. The launch film's effects are reused; the story adds a coin and a bell.
 */

type SfxId = keyof typeof manifest.sfx;
export type Hit = { at: number; id: SfxId; volume: number; duration?: number };

const many = (id: SfxId, volume: number, frames: number[]): Hit[] => frames.map((at) => ({ at, id, volume }));
const every = (n: number, from: number, step: number) => Array.from({ length: n }, (_, i) => Math.round(from + i * step));

const T = {
  wake: g("d4", "wake"),
  title: g("d4", undefined, 0, "end") + 16,
  scam: g("l5", "scam"),
  earned: g("p4", "earned"),
  never: g("a3", "never"),
  paid: g("t1", "Money"),
  keph: g("t5", "Keph"),
  logo: g("r5", "logo"),
  theArmy: g("r6", "the", 1),
  real: g("r6", "real"),
  z: g("c2", "Z"),
  mine: g("c6", "mine"),
  next: g("r7"),
  calling: g("v3", "This"),
};

export const HITS: Hit[] = [
  // ── 00 THE DREAM ──────────────────────────────────────────────────
  ...many("stamp", 0.5, every(5, 4, 13)),
  { at: 4 + 5 * 13, id: "impact", volume: 0.6 },
  { at: 84, id: "shimmer", volume: 0.25 },
  { at: g("d2", "best"), id: "bell", volume: 0.3 },
  { at: g("d3", "mark"), id: "bell", volume: 0.35 },
  { at: T.wake - 70, id: "riser", volume: 0.35 },
  { at: T.wake, id: "impact", volume: 0.55 },
  { at: T.wake, id: "powerdown", volume: 0.4 },
  { at: g("d4", "city"), id: "click", volume: 0.35 },
  ...many("click", 0.3, every(3, g("d4", "Again"), 4)),
  { at: T.title, id: "boom", volume: 0.5 },
  { at: T.title + 4, id: "shimmer", volume: 0.3 },
  // ── 01 THE NEW KID ────────────────────────────────────────────────
  { at: g("k1", "Saudi"), id: "ping", volume: 0.35 },
  { at: g("k1", "Saudi") + 16, id: "whoosh", volume: 0.25 },
  ...many("ping", 0.35, [g("k1", "Manila") + 2, g("k1", "Jolo") + 8, g("k1", "Zamboanga") + 8]),
  ...many("click", 0.4, [g("k2", "Every"), g("k2", "Every") + 9, g("k2", "over")]),
  ...many("tick", 0.3, [g("k2", "school") - 5, g("k2", "faces") - 5, g("k2", "rules") - 5]),
  { at: g("k3", "alien"), id: "glitch", volume: 0.16 },
  { at: g("k3", "mine"), id: "shimmer", volume: 0.3 },
  { at: g("k4") - 6, id: "whoosh", volume: 0.25 },
  ...many("tick", 0.3, [g("k4", "friendly"), g("k4", "And")]),
  // ── 02 THE FIRST PESO ─────────────────────────────────────────────
  ...many("click", 0.3, [g("p1", "father") - 4, g("p1", "mother") - 4]),
  { at: g("p1", "abroad") - 4, id: "whoosh", volume: 0.25 },
  { at: g("p1", "built") + 6, id: "confirm", volume: 0.35 },
  { at: g("p2", "copied") + 6, id: "load", volume: 0.35 },
  ...many("tick", 0.22, [...every(5, g("p3", "candy") - 2, 3), ...every(4, g("p3", "toys") - 2, 3), ...every(5, g("p3", "More"), 3)]),
  ...many("coin", 0.28, [...every(3, g("p3", "candy") + 10, 6), ...every(2, g("p3", "toys") + 10, 6), ...every(3, g("p3", "More") + 12, 6)]),
  { at: T.earned, id: "stamp", volume: 0.6 },
  { at: T.earned + 2, id: "coin", volume: 0.5 },
  { at: g("p5", "chasing") + 6, id: "whoosh", volume: 0.25 },
  // ── 03 LOCKDOWN ───────────────────────────────────────────────────
  { at: g("l1", "shut"), id: "powerdown", volume: 0.5 },
  { at: g("l1", "laptop") - 8, id: "shimmer", volume: 0.35 },
  { at: g("l2", "before") - 4, id: "typing", volume: 0.28, duration: 60 },
  ...many("blip", 0.25, every(5, g("l2", "before") + 4, 13)),
  ...many("load", 0.4, [g("l3", "code"), g("l3", "games"), g("l3", "YouTube"), g("l3", "3D"), g("l3", "Music")]),
  { at: g("l4", "rich") - 6, id: "riser", volume: 0.3 },
  ...many("coin", 0.4, [g("l4", "allowance") + 8, g("l4", "gift") + 8]),
  { at: T.scam, id: "glitch", volume: 0.45 },
  { at: T.scam, id: "impact", volume: 0.6 },
  { at: T.scam, id: "stamp", volume: 0.55 },
  { at: g("l5", "lesson"), id: "tick", volume: 0.3 },
  ...many("tick", 0.25, every(4, g("l6", "honor"), 6)),
  ...many("click", 0.25, every(4, g("l6", "failing"), 6)),
  // ── 04 LUNCH MONEY ────────────────────────────────────────────────
  { at: g("a1", "lunch"), id: "coin", volume: 0.35 },
  { at: g("a2", "skipped"), id: "stamp", volume: 0.4 },
  ...many("load", 0.35, [g("a2", "domains") - 2, g("a2", "Tools") - 2, g("a2", "Subscriptions") - 2]),
  { at: T.never, id: "stamp", volume: 0.55 },
  { at: T.never + 2, id: "powerdown", volume: 0.3 },
  ...many("gate", 0.4, [g("a4", "ChatGPT") - 2, g("a4", "Gemini") - 2, g("a4", "Claude") - 2]),
  { at: g("a4", "fast") - 14, id: "riser", volume: 0.3 },
  { at: g("a5", "failed"), id: "glitch", volume: 0.3 },
  { at: g("a5", "failed"), id: "ticking", volume: 0.3, duration: 46 },
  ...many("tick", 0.3, [g("a6", "clothing") - 2, g("a6", "ebook") - 2, ...every(8, g("a6", "YouTube") - 2, 3), ...every(2, g("a6", "Games") - 2, 3), ...every(12, g("a6", "App") - 2, 3)]),
  { at: g("a6", "buried"), id: "stamp", volume: 0.5 },
  { at: g("a6", "buried"), id: "boom", volume: 0.3 },
  ...many("tick", 0.3, [g("a7", "Big"), g("a7", "Late"), g("a7", "Nothing")]),
  // ── 05 THE TURN ───────────────────────────────────────────────────
  ...many("tick", 0.32, [g("t1", "clients") - 2, g("t1", "deadlines") - 2]),
  { at: T.paid, id: "stamp", volume: 0.6 },
  { at: T.paid + 2, id: "coin", volume: 0.45 },
  { at: g("t2", "one") - 6, id: "bell", volume: 0.3 },
  { at: g("t2", "library") - 6, id: "ticking", volume: 0.22, duration: 45 },
  { at: g("t2", "book") - 26, id: "typing", volume: 0.25, duration: 30 },
  ...many("load", 0.5, [g("t3", "nine") - 4, g("t3", "Four") - 4, g("t3", "Thirteen") - 4, g("t3", "three") - 4]),
  { at: g("t3", "three") + 20, id: "impact", volume: 0.4 },
  { at: g("t4", "This"), id: "powerdown", volume: 0.4 },
  { at: g("t5", "hidden") - 6, id: "heartbeat", volume: 0.4 },
  { at: T.keph - 2, id: "shockwave", volume: 0.4 },
  { at: T.keph, id: "shimmer", volume: 0.35 },
  { at: g("t5", "live") - 2, id: "confirm", volume: 0.4 },
  ...many("blip", 0.2, every(5, g("t5", "people") - 4, 4)),
  { at: g("t6", "saw") - 6, id: "bell", volume: 0.3 },
  // ── 06 THE ARMY ───────────────────────────────────────────────────
  ...many("blip", 0.25, every(6, g("r1", "agents") - 14, 4)),
  { at: g("r1", "recognized"), id: "whoosh", volume: 0.3 },
  { at: g("r1", "recognized") + 14, id: "lock", volume: 0.5 },
  { at: g("r2", "strategy") - 6, id: "whoosh", volume: 0.3 },
  { at: g("r2", "Company") - 6, id: "stamp", volume: 0.4 },
  ...many("tick", 0.25, every(4, g("r2", "many") - 6, 4)),
  { at: g("r2", "build") - 8, id: "load", volume: 0.4 },
  { at: g("r2", "general"), id: "ping", volume: 0.4 },
  ...many("load", 0.35, every(4, g("r2", "army"), 3)),
  { at: g("r2", "Every"), id: "launch", volume: 0.35 },
  { at: g("r3", "agent") - 8, id: "whoosh", volume: 0.3 },
  { at: g("r3", "order") - 2, id: "incoming", volume: 0.4 },
  { at: g("r3", "order") + 12, id: "lock", volume: 0.45 },
  { at: g("r3", "carries"), id: "blip", volume: 0.3 },
  { at: g("r3", "out"), id: "confirm", volume: 0.45 },
  { at: g("r4", "Redfox") - 2, id: "hit", volume: 0.5 },
  { at: g("r4", "Redfox"), id: "shimmer", volume: 0.35 },
  ...many("gate", 0.45, [g("r4", "finds"), g("r4", "studies"), g("r4", "writes"), g("r4", "flags")]),
  ...many("gate", 0.35, [g("rf", "guess"), g("rf", "listens"), g("rf", "calculates"), g("rf", "dives")]),
  { at: g("r5", "mark") - 2, id: "bell", volume: 0.35 },
  { at: T.logo, id: "hit", volume: 0.7 },
  { at: T.logo, id: "shockwave", volume: 0.5 },
  { at: T.theArmy, id: "impact", volume: 0.5 },
  { at: g("r6", "is"), id: "impact", volume: 0.4 },
  { at: T.real, id: "boom", volume: 0.6 },
  { at: T.real, id: "shockwave", volume: 0.5 },
  { at: T.next - 10, id: "whoosh", volume: 0.3 },
  { at: g("r7", "sales"), id: "confirm", volume: 0.4 },
  ...many("load", 0.4, [g("r7", "Internet") - 6, g("r7", "drones") - 6, g("r7", "robots") - 6, g("r7", "deep") - 6]),
  { at: g("r7", "limitless"), id: "shimmer", volume: 0.4 },
  { at: g("rb") - 8, id: "whoosh", volume: 0.25 },
  ...many("load", 0.4, [g("rb", "code") - 14, g("rb", "domain") - 22]),
  { at: g("rb", "bigger") - 8, id: "lock", volume: 0.5 },
  // ── 07 Z ──────────────────────────────────────────────────────────
  ...many("click", 0.25, [g("c1", "Mohammad"), g("c1", "Al-Ziyad"), g("c1", "M", 0), g("c1", "Samsal")]),
  ...many("load", 0.4, [g("c1", "M", 1), g("c1", "A"), g("c1", "Z"), g("c1", "M", 2), g("c1", "S")]),
  ...many("load", 0.35, [g("cn", "Sam"), g("cn", "Mohammad"), g("cn", "Al"), g("cn", "Al-Ziyad"), g("cn", "Ziyad"), g("cn", "Maz"), g("cn", "Yad")]),
  { at: g("cn", "sweet"), id: "bell", volume: 0.4 },
  { at: T.z, id: "boom", volume: 0.55 },
  { at: T.z, id: "shockwave", volume: 0.5 },
  { at: g("c3", "nineteen"), id: "click", volume: 0.3 },
  { at: g("c3", "twenty"), id: "confirm", volume: 0.35 },
  { at: g("c4", "Born") - 10, id: "whoosh", volume: 0.25 },
  { at: g("c4", "Next"), id: "whoosh", volume: 0.25 },
  { at: g("c4", "Manila") + 10, id: "ping", volume: 0.4 },
  { at: g("c5", "wrong"), id: "glitch", volume: 0.14 },
  { at: g("c6", "wasn't"), id: "tick", volume: 0.3 },
  { at: T.mine, id: "hit", volume: 0.5 },
  { at: T.mine, id: "shimmer", volume: 0.4 },
  ...many("tick", 0.3, every(5, g("v1") - 4, 8)),
  { at: g("v2", "back"), id: "powerdown", volume: 0.3 },
  { at: g("v3", "won't"), id: "impact", volume: 0.45 },
  { at: T.calling, id: "hit", volume: 0.45 },
  { at: g("v4") - 8, id: "whoosh", volume: 0.25 },
  { at: g("v4", "page") - 4, id: "stamp", volume: 0.35 },
  { at: g("c7", "beginning") - 4, id: "shimmer", volume: 0.35 },
  { at: g("c7", "promise") - 4, id: "bell", volume: 0.4 },
];

/** Camera shakes on the hardest beats. */
export const SHAKES: { at: number; amp: number; dur: number }[] = [
  { at: T.wake, amp: 10, dur: 10 },
  { at: T.earned, amp: 6, dur: 8 },
  { at: T.scam, amp: 16, dur: 14 },
  { at: T.never, amp: 6, dur: 8 },
  { at: T.paid, amp: 6, dur: 8 },
  { at: T.logo, amp: 12, dur: 12 },
  { at: T.theArmy, amp: 8, dur: 8 },
  { at: T.real, amp: 18, dur: 16 },
  { at: T.z, amp: 12, dur: 12 },
  { at: T.mine, amp: 8, dur: 10 },
  { at: T.calling, amp: 6, dur: 8 },
];

/** Full-frame flashes. */
export const FLASHES: { at: number; color: string; peak: number; dur: number }[] = [
  { at: 4 + 5 * 13, color: S.fox, peak: 0.3, dur: 8 },
  { at: T.title, color: S.gold, peak: 0.22, dur: 8 },
  { at: T.earned, color: S.gold, peak: 0.16, dur: 6 },
  { at: T.scam, color: S.bad, peak: 0.3, dur: 8 },
  { at: T.keph, color: S.gold, peak: 0.18, dur: 8 },
  { at: T.logo, color: S.fox, peak: 0.42, dur: 10 },
  { at: T.real, color: S.fox, peak: 0.34, dur: 10 },
  { at: T.z, color: S.gold, peak: 0.3, dur: 8 },
  { at: T.mine, color: S.gold, peak: 0.2, dur: 8 },
  { at: T.calling, color: S.gold, peak: 0.16, dur: 8 },
];

/** 1 while any narration line is being spoken (short attack and release), else 0. */
function speaking(frame: number) {
  let v = 0;
  for (const c of Object.values(VO)) {
    const a = c.startFrame + c.speechStart;
    const b = c.startFrame + c.speechEnd;
    if (frame < a - 10 || frame > b + 22) continue;
    v = Math.max(v, interpolate(frame, [a - 8, a, b + 4, b + 20], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  }
  return v;
}

const MUSIC_FULL = 0.52;
const MUSIC_DUCKED = 0.17;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const StoryAudio: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 20, TOTAL_FRAMES - 70, TOTAL_FRAMES - 4], [0, 1, 1, 0], clamp);
  // The finale is allowed to be loud: the score stays up under "the army is real".
  const finale = interpolate(frame, [T.theArmy - 6, T.theArmy, T.next - 40, T.next - 10], [0, 0.12, 0.12, 0], clamp);
  const musicVolume = (MUSIC_FULL - (MUSIC_FULL - MUSIC_DUCKED) * speaking(frame) + finale) * fade;
  const music = (manifest as { music: { file: string } | null }).music;
  const sfx = manifest.sfx as Record<string, { file: string; durationFrames: number }>;
  return (
    <>
      {music && <Audio name="Score" src={staticFile(music.file)} volume={musicVolume} />}
      {Object.entries(VO).map(([id, c]) => (
        <Audio key={id} name={`VO ${id}`} from={c.startFrame} src={staticFile(c.file)} volume={1} />
      ))}
      {HITS.filter((h) => h.at >= 0 && sfx[h.id]).map((h, i) => (
        <Audio key={i} name={`SFX ${h.id} @${h.at}`} from={h.at} durationInFrames={h.duration ?? sfx[h.id].durationFrames} src={staticFile(sfx[h.id].file)} volume={h.volume} />
      ))}
    </>
  );
};
