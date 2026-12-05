export const FPS = 30;
export const TOTAL_FRAMES = 2250; // 75s

/** Scene boundaries (global frames). Single source of truth for cuts, cues and audio placement. */
export const SCENES = {
  noise: { from: 0, duration: 240 },
  reveal: { from: 240, duration: 240 },
  recon: { from: 480, duration: 360 },
  enrich: { from: 840, duration: 360 },
  execute: { from: 1200, duration: 330 },
  handoff: { from: 1530, duration: 330 },
  vision: { from: 1860, duration: 240 },
  outro: { from: 2100, duration: 150 },
} as const;

export type SceneKey = keyof typeof SCENES;
