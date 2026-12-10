import story from "../manifest.json";
import safe from "../short-safe.manifest.json";

/*
 * The anime cut of "The Wrong Map" keeps the film's narration, score and timing exactly, but its
 * picture is generated clips at 24 frames a second, while the narration was laid out at 30. So the
 * existing timelines are converted here, once, rather than re-recorded: every frame number becomes
 * the nearest frame at 24. The audio files are used untouched.
 */
export const FPS = 24;

export type Word = { text: string; start: number; end: number };
export type Line = { file: string; scene: string; caption: boolean; text: string; startFrame: number; speechStart: number; speechEnd: number; words: Word[] };
type Manifest = { fps: number; totalFrames: number; scenes: Record<string, { from: number; duration: number }>; vo: Record<string, Line>; sfx: Record<string, { file: string; durationFrames: number }>; music: { file: string } | null };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");

function convert(m: Manifest) {
  const f = (n: number) => Math.round((n * FPS) / m.fps);
  // Times inside a line are converted as absolute frames, so a word never lands before its line.
  const vo = Object.fromEntries(
    Object.entries(m.vo).map(([id, l]) => {
      const at = f(l.startFrame);
      const rel = (n: number) => f(l.startFrame + n) - at;
      return [id, { ...l, startFrame: at, speechStart: rel(l.speechStart), speechEnd: rel(l.speechEnd), words: l.words.map((w) => ({ text: w.text, start: rel(w.start), end: rel(w.end) })) }];
    }),
  ) as Record<string, Line>;
  const scenes = Object.fromEntries(Object.entries(m.scenes).map(([id, s]) => [id, { from: f(s.from), duration: f(s.from + s.duration) - f(s.from) }]));
  const sfx = Object.fromEntries(Object.entries(m.sfx).map(([id, x]) => [id, { file: x.file, durationFrames: Math.max(1, f(x.durationFrames)) }]));

  /** Frame where a line (or the nth occurrence of a word in it) starts or ends. */
  function g(line: string, word?: string, nth = 0, edge: "start" | "end" = "start"): number {
    const l = vo[line];
    if (!l) throw new Error(`Unknown narration line "${line}"`);
    if (!word) return l.startFrame + (edge === "start" ? l.speechStart : l.speechEnd);
    const hit = l.words.filter((w) => norm(w.text) === norm(word))[nth];
    if (!hit) throw new Error(`Word "${word}" #${nth} is not in narration line "${line}"`);
    return l.startFrame + hit[edge];
  }
  return { total: f(m.totalFrames), scenes, vo, sfx, music: m.music, g };
}

/** The 4:53 film. */
export const STORY = convert(story as unknown as Manifest);
/** The 55-second public-safe short. */
export const SAFE = convert(safe as unknown as Manifest);
