import spec from "../../fog-of-war/shots.spec.json";
import state from "../../fog-of-war/state.json";
import { FPS, SCENES, TOTAL_FRAMES, g } from "./timeline";

/*
 * The edit: which shot is on screen when. Every cut point is a narration word or a scene boundary, so
 * the picture follows the voice. The clips themselves come from scripts/fog-gen.mjs.
 */

/** Which generation of clips the film plays: cheap drafts while cutting, finals for release. */
export const TIER: "draft" | "final" = "draft";

/** The take used for a shot (1 = the first one made). Only shots that use another take are listed. */
const TAKE: Record<string, number> = {};

/** Where in its 8-second clip a shot starts (seconds), and how fast it plays. */
const PLAY: Record<string, { start?: number; rate?: number }> = {
  // The stamp comes down late in the clip, and the line is short.
  order: { start: 3.2 },
};

export type Cut = { shot: string; scene: string; from: number; to: number; start: number; rate: number };

/** The end card takes over just before "Redfox. Find, research and email...". */
export const END_AT = g("w2") - 12;
export const FLARE_AT = SCENES.signal.from + 8;

const points: [string, number][] = [
  ["tent", 0],
  ["runner", g("b2") - 6],
  ["wartable-fog", g("b3") - 6],
  ["lamp", g("b4") - 8],
  ["flare", FLARE_AT],
  ["company", g("s2") - 5],
  ["scouts", SCENES.recon.from + 4],
  ["map-lift", g("r1", "and") - 4],
  ["intel", SCENES.intel.from + 4],
  ["order", SCENES.dispatch.from + 4],
  // Held past the start of the next line so the seal is seen lifting; the riders arrive on their word.
  ["riders", g("d2", "riders") - 3],
  ["signal-room", SCENES.signals.from + 4],
  ["dawn", SCENES.dawn.from + 6],
];

const SHOTS = Object.fromEntries(spec.shots.map((s) => [s.id, s]));
const CLIP_SECONDS = spec.video.durationSeconds;

export const CUTS: Cut[] = points.map(([shot, from], i) => {
  const to = i + 1 < points.length ? points[i + 1][1] : END_AT;
  const { start = 0, rate = 1 } = PLAY[shot] ?? {};
  if (!SHOTS[shot]) throw new Error(`Cut "${shot}" is not a shot in fog-of-war/shots.spec.json`);
  if (to <= from) throw new Error(`Cut "${shot}" ends before it starts (${from} to ${to})`);
  // A cut may not ask for more of a clip than exists, or the picture would freeze.
  const need = ((to - from) / FPS) * rate;
  if (need > CLIP_SECONDS - start + 0.01) throw new Error(`Cut "${shot}" needs ${need.toFixed(2)}s from ${start}s in, but the clip is ${CLIP_SECONDS}s long`);
  return { shot, scene: SHOTS[shot].act, from, to, start, rate };
});

export const cut = (shot: string): Cut => {
  const c = CUTS.find((x) => x.shot === shot);
  if (!c) throw new Error(`No cut for shot "${shot}"`);
  return c;
};

const FILES = state.shots as Record<string, { files: string[] } | undefined>;

/**
 * The clip file for a shot in this frame shape. A vertical film uses a vertical clip when one was made
 * and otherwise crops the wide one around the shot's focus point.
 */
export function clipFor(shot: string, vertical: boolean): { src: string; native: boolean; focusX: number } | null {
  const pick = (ratio: string) => {
    const files = FILES[`${shot}@${ratio}@${TIER}`]?.files ?? [];
    const file = files[(TAKE[shot] ?? 1) - 1] ?? files[0];
    return file ? file.replace(/^public\//, "") : null;
  };
  const focusX = SHOTS[shot]?.focusX ?? 0.5;
  const tall = vertical ? pick("9x16") : null;
  if (tall) return { src: tall, native: true, focusX };
  const wide = pick("16x9");
  return wide ? { src: wide, native: !vertical, focusX } : null;
}

/** The four units of the company are the four steps of the product. */
export const UNITS: { scene: string; n: string; unit: string; step: string }[] = [
  { scene: "recon", n: "01", unit: "RECON", step: "FIND" },
  { scene: "intel", n: "02", unit: "INTEL", step: "RESEARCH" },
  { scene: "dispatch", n: "03", unit: "DISPATCH", step: "SEND" },
  { scene: "signals", n: "04", unit: "SIGNALS", step: "SORT" },
];

export { TOTAL_FRAMES };
