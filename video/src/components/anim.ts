import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRING } from "../theme";

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 crisp spring starting at `delay` (scene-local frame). */
export function useEnter(delay = 0, durationInFrames = 18) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: SPRING, durationInFrames });
}

export const enterAt = (frame: number, fps: number, delay: number, durationInFrames = 18) =>
  spring({ frame: frame - delay, fps, config: SPRING, durationInFrames });

/** Clamped interpolate with an optional easing. */
export const lerp = (f: number, input: number[], output: number[], easing?: (t: number) => number) =>
  interpolate(f, input, output, { ...CLAMP, easing });

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
