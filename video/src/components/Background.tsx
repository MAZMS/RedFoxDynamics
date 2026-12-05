import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, alpha } from "../theme";

/** True-void black with a faint, slowly drifting engineering grid and a vignette. */
export const Background: React.FC<{ grid?: boolean }> = ({ grid = true }) => {
  const frame = useCurrentFrame();
  const line = alpha("#FFFFFF", 0.03);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
            backgroundSize: "72px 72px",
            backgroundPosition: `0px ${-frame * 0.25}px`,
            maskImage: "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 100%)",
          }}
        />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.65) 100%)" }} />
    </AbsoluteFill>
  );
};
