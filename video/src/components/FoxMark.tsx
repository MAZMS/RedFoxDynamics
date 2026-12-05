import React from "react";
import { C, alpha } from "../theme";

/** The Redfox chevron. Same geometry as the site mark (components/Logo.tsx). */
export const FoxMark: React.FC<{
  height: number;
  /** 0→1 stroke draw progress. */
  progress?: number;
  strokeWidth?: number;
  glow?: number;
  color?: string;
}> = ({ height, progress = 1, strokeWidth = 5, glow = 0, color = C.accent }) => (
  <svg
    viewBox="0 0 68 76"
    height={height}
    width={(height * 68) / 76}
    fill="none"
    overflow="visible"
    style={{ filter: glow > 0 ? `drop-shadow(0 0 ${glow}px ${alpha(color, 0.55)})` : undefined }}
  >
    <path
      d="M4 4L34 26.5L64 4L34 70Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="miter"
      strokeMiterlimit={10}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - progress}
    />
  </svg>
);
