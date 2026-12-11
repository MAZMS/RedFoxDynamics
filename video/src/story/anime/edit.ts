import spec from "../../../founder-story/shots.spec.json";
import state from "../../../founder-story/state.json";
import { type Borrowed, type Cut, type Play, type Point, type ShotsState, type Zoom, createEdit } from "../../shots/edit";
import { FPS, STORY } from "./timeline";

/*
 * The anime cut of "The Wrong Map": which generated shot is on screen when. The narration and its
 * timing are the original film's; every cut point below is one of its words or scene boundaries.
 * Shot list and rules: founder-story/ANIME.md. Clips: scripts/fog-gen.mjs --film=founder-story.
 */

const { g, scenes: S } = STORY;

/** The take used for a shot (1 = the first one made), keyed "shot@16x9" or "shot@9x16". */
const TAKE: Record<string, number> = {
  // In the first take the backpack vanishes and the dawn turns to night halfway through.
  "departure@16x9": 2,
};

/** Where in its clip a shot starts (seconds) and how fast it plays. Check after regenerating a shot. */
const PLAY: Play = {
  // In its first second and a half a stack of parcels fades into the foreground out of nothing.
  boxes: { start: 1.8 },
};
const PLAY_TALL: Play = {
  // The vertical take's lamp goes out after a second and the rest is dark: play it slower so the
  // shelf is lit for most of the cut.
  shelf: { rate: 0.7 },
};

/** Shots shown as their keyframe with a slow push-in, because no clip of them was usable. */
const STILLS: string[] = [];

/** Shots enlarged a little to push a black bar at the frame's edge out of view. */
const ZOOM: Record<string, Zoom> = {
  // The clip came back with a thin letterbox bar along the top and bottom.
  envelope: 1.045,
  // Two seconds in, the figure leans into the top-left corner in profile. Enlarging away from the
  // bottom-right corner cuts that corner off, so the face is never in frame.
  freelance: { scale: 1.16, origin: "100% 100%" },
  // The head at the left edge is turned away, but an eyelash shows past the cheek: cut that edge off.
  empirepage: { scale: 1.16, origin: "100% 100%" },
  // The vertical take has the same lean, at the left edge: enlarging away from the right edge cuts it.
  "freelance@9x16": { scale: 1.12, origin: "100% 50%" },
};

/** The second time the dream's sky is shown, with the logo drawn over it, it picks up two seconds in. */
export const SKY_AGAIN = { start: 2 };

/**
 * "So I'm building Redfox Dynamics. It finds..., studies..., writes..., and flags the replies": these
 * five beats play Redfox's own film, "Fog of War". They are that film's clips, not new ones.
 */
const fog = (shot: string, tall = true) => ({ act: "army", wide: `fog/shots/final/${shot}-16x9-t1.mp4`, ...(tall ? { tall: `fog/shots/final/${shot}-9x16-t1.mp4` } : {}), seconds: 8 });
const BORROWED: Borrowed = {
  "fog-company": fog("company"),
  "fog-scouts": fog("scouts"),
  "fog-intel": fog("intel"),
  "fog-riders": { ...fog("riders"), tall: "fog/shots/final/riders-9x16-t2.mp4" },
  "fog-signal": fog("signal-room"),
};

export const { makeCuts, clipFor } = createEdit({ spec, state: state as unknown as ShotsState, fps: FPS, tier: "final", take: TAKE, play: PLAY, playTall: PLAY_TALL, stills: STILLS, borrowed: BORROWED, zoom: ZOOM });

/** The six opening numbers play on black before the first shot. */
export const HOOK_END = Math.round(2.8 * FPS);
/** The title card runs from just after "Again." to the first chapter. */
export const TITLE_AT = g("d4", undefined, 0, "end") + 13;

const POINTS: Point[] = [
  // ── The dream ───────────────────────────────────────────────────
  ["lake", HOOK_END],
  ["goldfigure", g("d2") - 4],
  ["starmark", g("d3") - 4],
  ["wake", g("d4") - 4],
  // ── 01 The new kid ──────────────────────────────────────────────
  ["desert", S.kid.from],
  ["capital", g("k1", "Then") - 3],
  ["island", g("k1", "Jolo") - 3],
  ["port", g("k1", "Zamboanga") - 3],
  ["schoolgate", g("k2") - 4],
  ["corridor", g("k2", "New", 1) - 3],
  ["classroom", g("k3") - 4],
  ["oddmap", g("k3", "mine") - 6],
  ["notebook", g("k4") - 4],
  ["alone", g("k4", "And") - 4],
  // ── 02 The first peso ───────────────────────────────────────────
  ["parents", S.peso.from],
  ["shop", g("p1", "then") - 3],
  ["stall", g("p2") - 4],
  ["selling", g("p3") - 4],
  ["coin", g("p4") - 4],
  ["running", g("p5") - 4],
  // ── 03 Lockdown ─────────────────────────────────────────────────
  ["windows", S.lockdown.from],
  ["laptop", g("l1", "And") - 4],
  ["errors", g("l2", "Nobody") - 3],
  ["making", g("l3") - 4],
  ["chart", g("l4") - 4],
  ["envelope", g("l4", "So") - 3],
  ["scam", g("l5") - 3],
  ["honors", g("l6") - 4],
  ["nightfail", g("l6", "At", 1) - 3],
  // ── 04 Lunch money ──────────────────────────────────────────────
  ["dreamdesk", S.allowance.from],
  ["tray", g("a1", "All") - 4],
  ["receipts", g("a2", "I", 1) - 3],
  ["shelf", g("a3") - 4],
  ["aiscreen", g("a4") - 4],
  ["fasttyping", g("a4", "Now") - 3],
  ["crash", g("a5") - 3],
  ["boxes", g("a6") - 4],
  ["wall", g("a6", "App") - 3],
  ["buried", g("a6", "Most") - 3],
  ["dawndesk", g("a7") - 3],
  // ── 05 The turn ─────────────────────────────────────────────────
  ["freelance", S.turn.from],
  ["paid", g("t1", "Money") - 3],
  ["library", g("t2") - 4],
  ["restarts", g("t3") - 4],
  ["calendar", g("t3", "Thirteen") - 3],
  ["librarydark", g("t4") - 4],
  ["onelight", g("t5") - 4],
  ["readers", g("t5", "It's") - 3],
  // "I saw it before I built it.": the dream again.
  ["lake", g("t6") - 4, { start: 3 }],
  // ── 06 The army ─────────────────────────────────────────────────
  ["agents", S.army.from],
  ["gamekid", g("r2") - 4],
  ["buildorder", g("r2", "I", 1) - 3],
  ["wartable", g("r2", "One") - 3],
  ["unit", g("r3") - 4],
  ["fog-company", g("r4") - 3, { start: 0.6 }],
  ["fog-scouts", g("r4", "It") - 3, { start: 2.5 }],
  ["fog-intel", g("r4", "studies") - 2, { start: 3.6 }],
  ["fog-riders", g("r4", "writes") - 2, { start: 0.4 }],
  ["fog-signal", g("r4", "and") - 2, { start: 2.2 }],
  ["foxlisten", g("rf") - 4],
  ["foxdive", g("rf", "It", 2) - 2],
  // "The mark from my dreams? It's the logo.": the dream's sky again, with the real mark drawn over it.
  ["starmark", g("r5") - 4, SKY_AGAIN],
  ["armyreal", g("r6") - 4],
  ["skyline", g("r7") - 4],
  ["workbench", g("r7", "I've") - 3],
  ["horizon", g("r7", "Maybe") - 3],
  ["lab", g("rb") - 4],
  ["plan", g("rb", "Biology", 1) - 3],
  // ── 07 Z ────────────────────────────────────────────────────────
  ["signature", S.close.from],
  ["voices", g("cn") - 4],
  ["sweetname", g("cn", "And") - 3],
  ["stage", g("c2") - 4],
  ["candle", g("c3") - 4],
  ["departure", g("c4") - 4],
  ["mapunfold", g("c5") - 4],
  ["mapglow", g("c6") - 3],
  ["stairs", g("v1") - 4],
  ["summit", g("v3") - 4],
  ["empirepage", g("v4") - 4],
  ["sunrise", g("c7") - 6],
];

export const CUTS: Cut[] = makeCuts(POINTS, STORY.total, { stretch: true });

/** The nth time a shot is on screen (0 = the first). */
export const cut = (shot: string, nth = 0): Cut => {
  const c = CUTS.filter((x) => x.shot === shot)[nth];
  if (!c) throw new Error(`No cut #${nth} for shot "${shot}"`);
  return c;
};

/** Chapter names, as in the original film. The dream has none. */
export const CHAPTERS: { scene: keyof typeof S; n: string; name: string }[] = [
  { scene: "kid", n: "01", name: "THE NEW KID" },
  { scene: "peso", n: "02", name: "THE FIRST PESO" },
  { scene: "lockdown", n: "03", name: "LOCKDOWN" },
  { scene: "allowance", n: "04", name: "LUNCH MONEY" },
  { scene: "turn", n: "05", name: "THE TURN" },
  { scene: "army", n: "06", name: "THE ARMY" },
  { scene: "close", n: "07", name: "Z" },
];
