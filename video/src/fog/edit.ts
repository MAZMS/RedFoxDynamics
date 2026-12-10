import spec from "../../fog-of-war/shots.spec.json";
import state from "../../fog-of-war/state.json";
import { FPS, SCENES, TOTAL_FRAMES, g } from "./timeline";

/*
 * The edit: which shot is on screen when. Every cut point is a narration word or a scene boundary, so
 * the picture follows the voice. The clips themselves come from scripts/fog-gen.mjs.
 */

/** Which generation of clips the films play: cheap drafts while cutting, finals for release. */
export const TIER: "draft" | "final" = "final";

/** The take used for a shot (1 = the first one made), per frame shape. Only exceptions are listed. */
const TAKE: Record<string, number> = {
  // Take 1 lost the letter's writing when it was laid down.
  "order@16x9": 2,
  // In take 1 the rider left the bottom of the frame in the first second.
  "riders@9x16": 2,
};

/**
 * Where in its 8-second clip a shot starts (seconds), and how fast it plays. These follow the chosen
 * takes: check them again after regenerating a shot.
 */
export const PLAY: Record<string, { start?: number; rate?: number }> = {
  // Stops before the flare flares up into a torch.
  flare: { rate: 0.85 },
  // The pins are all in place only in the last seconds, as the camera pulls back.
  "map-lift": { start: 5.3 },
  // The stamp goes down at 3.3s and lifts off the seal at 5.5s; a little fast so the seal shows on "order".
  order: { start: 3.0, rate: 1.25 },
};

/**
 * The vertical clips are separate takes with their own timing, so a shot can start and run differently
 * in a vertical film. Shots not listed here use the same values as the wide film.
 */
export const PLAY_TALL: typeof PLAY = {
  // The vertical flare climbs as one long streak; it plays as it is.
  flare: {},
  // Ends before the Captain fills the frame under a pennant grown large.
  company: { rate: 0.85 },
  // The vertical map keeps its pins the whole way: the mist clears first, then the hand comes in.
  "map-lift": {},
  // The stamp is down by 4.5s and lifts off the seal at about 6.5s.
  order: { start: 4.2 },
};

type Playback = { start: number; rate: number };
/** `tall` is how the vertical clip plays when the film is vertical and such a clip exists. */
export type Cut = Playback & { shot: string; scene: string; from: number; to: number; tall: Playback };

const SHOTS = Object.fromEntries(spec.shots.map((s) => [s.id, s]));
const CLIP_SECONDS = spec.video.durationSeconds;

/**
 * Turns a list of [shot, first frame] into cuts, each running to the next one (the last to `end`).
 * A cut may not ask for more of a clip than exists, or the picture would freeze. With `stretch`, a cut
 * that is a little too long plays its clip slightly slower instead; without it, that is an error.
 */
export function makeCuts(points: [string, number][], end: number, { stretch = false, play = PLAY, tall = PLAY_TALL }: { stretch?: boolean; play?: typeof PLAY; tall?: typeof PLAY } = {}): Cut[] {
  return points.map(([shot, from], i) => {
    const to = i + 1 < points.length ? points[i + 1][1] : end;
    if (!SHOTS[shot]) throw new Error(`Cut "${shot}" is not a shot in fog-of-war/shots.spec.json`);
    if (to <= from) throw new Error(`Cut "${shot}" ends before it starts (${from} to ${to})`);
    const seconds = (to - from) / FPS;
    const fit = ({ start = 0, rate = 1 }: { start?: number; rate?: number }, which: string): Playback => {
      const have = CLIP_SECONDS - start - 0.05;
      if (seconds * rate <= have) return { start, rate };
      if (!stretch || have / seconds < 0.7) throw new Error(`Cut "${shot}" (${which}) needs ${(seconds * rate).toFixed(2)}s from ${start}s in, but the clip is ${CLIP_SECONDS}s long`);
      return { start, rate: have / seconds };
    };
    const wide = fit(play[shot] ?? {}, "wide");
    return { shot, scene: SHOTS[shot].act, from, to, ...wide, tall: fit(tall[shot] ?? play[shot] ?? {}, "vertical") };
  });
}

/** The end card takes over just before "Redfox. Find, research and email...". */
export const END_AT = g("w2") - 12;
export const FLARE_AT = SCENES.signal.from + 8;

export const CUTS: Cut[] = makeCuts(
  [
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
  ],
  END_AT,
);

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
    const file = files[(TAKE[`${shot}@${ratio}`] ?? 1) - 1] ?? files[0];
    return file ? file.replace(/^public\//, "") : null;
  };
  const focusX = SHOTS[shot]?.focusX ?? 0.5;
  const tall = vertical ? pick("9x16") : null;
  if (tall) return { src: tall, native: true, focusX };
  const wide = pick("16x9");
  return wide ? { src: wide, native: !vertical, focusX } : null;
}

/** The four units of the company are the four steps of the product. */
export type Unit = { scene: "recon" | "intel" | "dispatch" | "signals"; n: string; unit: string; step: string };
export const UNITS: Unit[] = [
  { scene: "recon", n: "01", unit: "RECON", step: "FIND" },
  { scene: "intel", n: "02", unit: "INTEL", step: "RESEARCH" },
  { scene: "dispatch", n: "03", unit: "DISPATCH", step: "SEND" },
  { scene: "signals", n: "04", unit: "SIGNALS", step: "SORT" },
];

export { TOTAL_FRAMES };
