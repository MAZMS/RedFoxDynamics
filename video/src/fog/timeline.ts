import manifest from "./film.manifest.json";

/**
 * "Fog of War" is timed the same way as the origin story: scripts/generate-story-audio.mjs --film=film
 * lays the narration lines end to end, and every cut and sound reads its frame from the word
 * timestamps here. Re-recording a line re-times the picture.
 *
 * 24 frames a second, to match the Veo clips.
 */
export const FPS = 24;
export const TOTAL_FRAMES: number = manifest.totalFrames;

export const SCENE_IDS = ["blind", "signal", "recon", "intel", "dispatch", "signals", "dawn"] as const;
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
