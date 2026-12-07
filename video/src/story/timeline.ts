import manifest from "./manifest.json";

/**
 * The film's timeline is derived from the narration by scripts/generate-story-audio.mjs: every line
 * starts a set pause after the previous one ends. Scenes read their beats from the word timestamps
 * here, so re-recording a line re-times the picture automatically.
 */
export const FPS = 30;
export const TOTAL_FRAMES: number = manifest.totalFrames;

export const SCENE_IDS = ["dream", "kid", "peso", "lockdown", "allowance", "turn", "army", "close"] as const;
export type SceneId = (typeof SCENE_IDS)[number];
export const SCENES = manifest.scenes as Record<SceneId, { from: number; duration: number }>;

export type Word = { text: string; start: number; end: number };
export type Clip = {
  file: string;
  scene: SceneId;
  caption: boolean;
  text: string;
  startFrame: number;
  speechStart: number;
  speechEnd: number;
  words: Word[];
};
export const VO = manifest.vo as unknown as Record<string, Clip>;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");

/** Global frame where a line (or the nth occurrence of a word in it) starts or ends. */
export function g(clip: string, word?: string, nth = 0, edge: "start" | "end" = "start"): number {
  const c = VO[clip];
  if (!c) throw new Error(`Unknown narration line "${clip}"`);
  if (!word) return c.startFrame + (edge === "start" ? c.speechStart : c.speechEnd);
  const hit = c.words.filter((w) => norm(w.text) === norm(word))[nth];
  if (!hit) throw new Error(`Word "${word}" #${nth} is not in narration line "${clip}"`);
  return c.startFrame + hit[edge];
}

/** The same beat as a scene-local frame (local to the scene the line belongs to). */
export const at = (clip: string, word?: string, nth = 0, edge: "start" | "end" = "start") =>
  g(clip, word, nth, edge) - SCENES[VO[clip].scene].from;

/** Scene-local frame where a line stops being spoken. */
export const endOf = (clip: string) => at(clip, undefined, 0, "end");
