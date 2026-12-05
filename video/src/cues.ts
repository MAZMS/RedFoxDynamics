import manifest from "./audio/manifest.json";
import { SCENES, type SceneKey } from "./timeline";

type Word = { text: string; start: number; end: number };
export type Clip = {
  file: string;
  voice: "narrator" | "ai";
  caption: boolean;
  text: string;
  startFrame: number;
  speechStart: number;
  speechEnd: number;
  words: Word[];
};

export const VO = (manifest as unknown as { vo: Record<string, Clip> }).vo;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");

/**
 * Global frame where a narration word starts (or ends), read from the ElevenLabs timestamps.
 * `nth` picks a repeated word. Falls back to a fixed frame if the clip or word is missing.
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

/** Every story beat, in global frames. Scenes, FX and the audio layer all read from here. */
export const CUES = {
  // 01 Attack
  inbox: cue("n01", "inbox", 43),
  attack: cue("n02", "attack", 83),
  swarmStart: 78,
  joke1: 124, // "Hope this finds you well..." → IT DIDN'T.
  joke1Stamp: 146,
  joke2: cue("n03", "All", 184) - 4, // "Quick question?" ×47
  joke2Stamp: cue("n03", "same", 205),
  replyRate: cue("ai01", "Reply", 216),
  replyRateSlam: cue("ai01", "percent", 269),
  crtOff: 272,
  thesis: 285,
  blind: cue("n04", "Blind", 354),
  riser: 366,
  // 02 Reveal
  lockOn: 440,
  wordmark: cue("n05", "Redfox", 462),
  tagline: 496,
  hunts: cue("n06", "hunts", 571),
  // 03 Recon
  opTitle: cue("ai02", "First", 621),
  radar: 672,
  companies: cue("n07", "companies", 712),
  three: cue("n07", "Three", 746),
  spot: cue("n07", "Can", 801),
  detected: cue("ai03", "Signals", 850),
  feed: 882,
  lock: cue("ai04", "locked", 915),
  acquired: cue("ai04", "Cloud", 945) - 13,
  // 04 Enrich
  elena: cue("n08", "Elena", 974),
  hiring: cue("n08", "hiring", 1011),
  inboxField: cue("n08", "inbox", 1062),
  warZone: cue("n08", "war", 1096),
  armory: 1116,
  load1: cue("n09", "Redfox", 1130),
  load2: cue("n09", "writes", 1151),
  load3: cue("n09", "one", 1167),
  typeStart: 1170,
  armed: cue("ai05", "armed", 1255),
  // 05 Execute
  sendClick: cue("n10", "Send", 1297) + 3,
  launch: 1310,
  senders: cue("n11", "inboxes", 1340),
  gate1: cue("n11", "Through", 1399),
  gate2: cue("n11", "every", 1407) + 5,
  gate3: cue("n11", "filter", 1419) + 5,
  wall: 1436,
  slowMo: 1440,
  landed: cue("n12", "Straight", 1470),
  // 06 Handoff
  opened: 1548,
  typing: 1575,
  andThen: cue("n13", "And", 1605),
  reply: 1678, // the music's return hit
  analyze: 1700,
  warm: cue("ai06", "Warm", 1722) + 2,
  success: cue("ai06", "confirmed", 1744) - 8,
  handoff: cue("n15", "Full", 1764),
  hunt: cue("n16", "AI", 1828),
  // 07 Vision
  missionOne: cue("n17", "one", 1933),
  voice: cue("n18", "Voice", 1942),
  oneEngine: cue("n18", "one", 2016),
  everything: cue("n18", "everything", 2040),
  // 08 Outro
  outro: 2116,
  cta: cue("n20", "Request", 2194),
} as const;

/** Camera shakes on impacts (global frames). */
export const SHAKES: { at: number; amp: number; dur: number }[] = [
  { at: CUES.blind, amp: 10, dur: 10 },
  { at: CUES.lockOn, amp: 18, dur: 16 },
  { at: CUES.opTitle, amp: 8, dur: 8 },
  { at: CUES.acquired, amp: 8, dur: 8 },
  { at: CUES.warZone, amp: 10, dur: 10 },
  { at: CUES.armed, amp: 6, dur: 8 },
  { at: CUES.launch, amp: 8, dur: 8 },
  { at: CUES.landed, amp: 14, dur: 14 },
  { at: CUES.reply, amp: 12, dur: 12 },
  { at: CUES.success, amp: 8, dur: 8 },
  { at: CUES.missionOne, amp: 6, dur: 8 },
  { at: CUES.outro, amp: 10, dur: 10 },
];

/** Full-frame flashes on the biggest hits. */
export const FLASHES: { at: number; color: string; peak: number; dur: number }[] = [
  { at: CUES.blind, color: "#E84C1E", peak: 0.22, dur: 6 },
  { at: CUES.lockOn, color: "#E84C1E", peak: 0.55, dur: 10 },
  { at: CUES.launch, color: "#FFFFFF", peak: 0.22, dur: 5 },
  { at: CUES.landed, color: "#22C55E", peak: 0.28, dur: 8 },
  { at: CUES.reply, color: "#FFFFFF", peak: 0.32, dur: 8 },
  { at: CUES.outro, color: "#E84C1E", peak: 0.28, dur: 8 },
];
