import manifest from "./audio/manifest.json";
import { SCENES, type SceneKey } from "./timeline";

type Word = { text: string; start: number; end: number };
type Clip = { file: string; startFrame: number; speechStart: number; speechEnd: number; words: Word[] };

export const VO = (manifest as unknown as { vo: Record<string, Clip> }).vo;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");

/**
 * Global frame where a narration word starts (or ends), read from the ElevenLabs timestamps.
 * `nth` picks a repeated word. Falls back to a fixed frame if the clip or word is missing,
 * so the video still renders before `npm run audio` has been run.
 */
export function cue(clip: string, word: string, fallback: number, nth = 0, edge: "start" | "end" = "start"): number {
  const c = VO[clip];
  const hits = c?.words.filter((w) => norm(w.text) === norm(word)) ?? [];
  const hit = hits[nth];
  return hit ? c.startFrame + hit[edge] : fallback;
}

/** All words of a clip with global frame timings. */
export function clipWords(clip: string): Word[] {
  const c = VO[clip];
  return c ? c.words.map((w) => ({ text: w.text, start: c.startFrame + w.start, end: c.startFrame + w.end })) : [];
}

/** Convert a global cue to a scene-local frame. */
export const local = (scene: SceneKey, globalFrame: number) => globalFrame - SCENES[scene].from;

/**
 * Every beat that is synced to the narration, in global frames.
 * Scenes and the audio layer both read from here so picture and sound never drift apart.
 */
export const CUES = {
  // 01 Noise
  cut: 140,
  // 02 Reveal
  wordmark: cue("s02", "Redfox", 300),
  tagline: cue("s02", "Signal-first", 345),
  // 03 Recon
  scan: cue("s03", "tracks", 590),
  row1: cue("s03", "funding", 651),
  row2: cue("s03", "hires", 679),
  row3: cue("s03", "leadership", 710),
  lock: cue("s03", "scores", 748),
  // 04 Enrich
  verified: cue("s04", "Verified", 916),
  context: cue("s04", "context", 969),
  typeStart: cue("s04", "email", 1010),
  // 05 Execute
  senders: cue("s05", "Isolated", 1314),
  health: cue("s05", "health", 1385),
  primary: cue("s05", "primary", 1444),
  // 06 Handoff
  reply: cue("s06", "replies", 1577),
  analyze: cue("s06", "reads", 1621),
  warm: cue("s06", "intent", 1632, 0, "end"),
  handoff: cue("s06", "hands", 1663),
  // 07 Vision
  move1: cue("s07", "live", 1886),
  move2: cue("s07", "Voice", 1906),
  move3: cue("s07", "OS", 1983),
  // 08 Outro
  cta: cue("s08", "Request", 2155),
} as const;
