import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { lerp } from "../../components/anim";
import plates from "../plates.json";

const COUNTS = plates as Record<string, number>;

/**
 * An AI-generated film clip used as a dim background behind the graphics, between two scene-local
 * frames. The clip is played from an image sequence (scripts/extract-plates.mjs) rather than a video
 * element, so it stays in step when the 60-second cut re-times a scene, and it runs forwards then
 * backwards so a five-second clip can sit under a longer shot without a visible loop.
 *
 * These are illustrations, not footage of real events. A plate that has not been extracted is skipped.
 */
export const Plate: React.FC<{ name: string; from: number; to: number; opacity?: number; rate?: number; fade?: number }> = ({
  name,
  from,
  to,
  opacity = 0.35,
  rate = 0.5,
  fade = 10,
}) => {
  const f = useCurrentFrame();
  const count = COUNTS[name];
  if (!count || f < from || f >= to) return null;
  const o = lerp(f, [from, from + fade, to - fade, to], [0, 1, 1, 0]) * opacity;
  const period = 2 * (count - 1);
  const m = ((f - from) * rate) % period;
  const index = Math.max(0, Math.min(count - 1, Math.round(m <= count - 1 ? m : period - m)));
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <Img src={staticFile(`story/plates/${name}/${String(index + 1).padStart(4, "0")}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};
