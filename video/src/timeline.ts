export const FPS = 30;
export const TOTAL_FRAMES = 2250; // 75s

/**
 * Scene boundaries (global frames). Cut points are placed on the music: the reveal drop at f440
 * (inside Reveal), the suspense dip and return hit at f1560/f1678 (inside Handoff).
 */
export const SCENES = {
  attack: { from: 0, duration: 400 }, // inbox under attack (0–285) + thesis (285–400)
  reveal: { from: 400, duration: 200 },
  recon: { from: 600, duration: 360 },
  enrich: { from: 960, duration: 330 },
  execute: { from: 1290, duration: 240 },
  handoff: { from: 1530, duration: 372 },
  vision: { from: 1902, duration: 214 },
  outro: { from: 2116, duration: 134 },
} as const;

export type SceneKey = keyof typeof SCENES;

/** Frames where the HUD overlay is visible (hidden for the thesis, the reveal and the outro). */
export const HUD_RANGES: [number, number][] = [
  [0, 272],
  [600, 2116],
];
