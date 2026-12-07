import React from "react";
import { alpha } from "../../theme";
import { S } from "../theme";

/** Z's route as a little glyph: Saudi Arabia, then the four stops in the Philippines. */
const MINE = "M12 38 L68 24 L90 74 L52 86 L66 62";
const SAME = "M18 50 L82 50";

/**
 * One "map" card. Everyone else holds the same one (a straight line from A to B); Z's is different.
 * The close reveals what the odd shape was all along: the route of Z's own life.
 */
export const MapCard: React.FC<{ mine?: boolean; size?: number; color?: string; draw?: number; dim?: number; glow?: number }> = ({
  mine = false,
  size = 150,
  color,
  draw = 1,
  dim = 1,
  glow = 0,
}) => {
  const c = color ?? (mine ? S.gold : S.dim);
  const dots: [number, number][] = mine ? [[12, 38], [68, 24], [90, 74], [52, 86], [66, 62]] : [[18, 50], [82, 50]];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.12,
        background: mine ? alpha(c, 0.07) : S.surface,
        border: `${mine ? 2 : 1.5}px solid ${mine ? c : S.line}`,
        boxShadow: glow > 0 ? `0 0 ${glow}px ${alpha(c, 0.45)}` : undefined,
        opacity: dim,
      }}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" fill="none">
        <path d={mine ? MINE : SAME} stroke={c} strokeWidth={mine ? 3 : 2.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={mine ? 4 : 3.5} fill={c} opacity={draw >= (i + 0.5) / dots.length ? 1 : 0.15} />
        ))}
      </svg>
    </div>
  );
};
