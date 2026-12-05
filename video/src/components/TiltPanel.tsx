import React from "react";
import { useCurrentFrame } from "remotion";
import { C, alpha } from "../theme";
import { MONO } from "../fonts";
import { lerp, useEnter } from "./anim";
import { useLayout } from "./layout";

/**
 * Dark elevated UI surface on a subtle 3D tilt. Enters with a crisp spring from a steeper angle,
 * then drifts a few degrees over the scene so it never feels static.
 */
export const TiltPanel: React.FC<{
  width: number;
  height?: number;
  delay?: number;
  rx?: number;
  ry?: number;
  title?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
  style?: React.CSSProperties;
  bodyStyle?: React.CSSProperties;
}> = ({ width, height, delay = 0, rx, ry, title, right, children, style, bodyStyle }) => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const p = useEnter(delay, 26);
  const baseX = rx ?? (vertical ? 6 : 9);
  const baseY = ry ?? (vertical ? -4 : -11);
  const drift = lerp(frame, [delay, delay + 360], [0, 1]);
  const rotX = baseX + (1 - p) * 16 - drift * 2;
  const rotY = baseY + (1 - p) * -14 + drift * 4;
  return (
    <div style={{ perspective: 2200, ...style }}>
      <div
        style={{
          width,
          height,
          background: C.surface,
          border: `1px solid ${C.line}`,
          borderRadius: 16,
          overflow: "hidden",
          position: "relative",
          opacity: p,
          transform: `translateY(${(1 - p) * 70}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${0.95 + 0.05 * p})`,
          boxShadow: `0 60px 140px -30px rgba(0,0,0,0.9), 0 0 0 1px ${alpha("#FFFFFF", 0.015)} inset`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1,
            background: `linear-gradient(90deg, transparent, ${alpha("#FFFFFF", 0.12)}, transparent)`,
          }}
        />
        {(title || right) && (
          <div
            style={{
              height: vertical ? 64 : 56,
              borderBottom: `1px solid ${C.line}`,
              padding: "0 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: MONO,
              fontSize: vertical ? 17 : 15,
              letterSpacing: "0.16em",
              color: C.muted,
              textTransform: "uppercase",
            }}
          >
            <span>{title}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>{right}</span>
          </div>
        )}
        <div style={bodyStyle}>{children}</div>
      </div>
    </div>
  );
};
