import React from "react";
import { useCurrentFrame } from "remotion";
import { C, alpha } from "../theme";

/** Live indicator: solid core plus an expanding ring. */
export const PulseDot: React.FC<{ size?: number; color?: string; period?: number; offset?: number }> = ({
  size = 10,
  color = C.accent,
  period = 36,
  offset = 0,
}) => {
  const frame = useCurrentFrame();
  const t = (((frame + offset) % period) + period) % period / period;
  return (
    <span style={{ position: "relative", width: size, height: size, display: "inline-block", flexShrink: 0 }}>
      <span
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 ${size}px ${alpha(color, 0.7)}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `1.5px solid ${color}`,
          transform: `scale(${1 + t * 1.8})`,
          opacity: 0.8 * (1 - t),
        }}
      />
    </span>
  );
};
