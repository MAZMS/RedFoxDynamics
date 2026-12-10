import spec from "../../fog-of-war/shots.spec.json";
import state from "../../fog-of-war/state.json";
import { type Cut, type Play, type ShotsState, createEdit } from "../shots/edit";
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
export const PLAY: Play = {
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
export const PLAY_TALL: Play = {
  // The vertical flare climbs as one long streak; it plays as it is.
  flare: {},
  // Ends before the Captain fills the frame under a pennant grown large.
  company: { rate: 0.85 },
  // The vertical map keeps its pins the whole way: the mist clears first, then the hand comes in.
  "map-lift": {},
  // The stamp is down by 4.5s and lifts off the seal at about 6.5s.
  order: { start: 4.2 },
};

export type { Cut };
export const { makeCuts, clipFor } = createEdit({ spec, state: state as unknown as ShotsState, fps: FPS, tier: TIER, take: TAKE, play: PLAY, playTall: PLAY_TALL });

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

/** The four units of the company are the four steps of the product. */
export type Unit = { scene: "recon" | "intel" | "dispatch" | "signals"; n: string; unit: string; step: string };
export const UNITS: Unit[] = [
  { scene: "recon", n: "01", unit: "RECON", step: "FIND" },
  { scene: "intel", n: "02", unit: "INTEL", step: "RESEARCH" },
  { scene: "dispatch", n: "03", unit: "DISPATCH", step: "SEND" },
  { scene: "signals", n: "04", unit: "SIGNALS", step: "SORT" },
];

export { TOTAL_FRAMES };
