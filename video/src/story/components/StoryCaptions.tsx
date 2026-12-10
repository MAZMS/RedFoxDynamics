import React from "react";
import { useCurrentFrame } from "remotion";
import { SANS } from "../../fonts";
import { alpha } from "../../theme";
import { lerp } from "../../components/anim";
import { useLayout } from "../../components/layout";
import { S } from "../theme";
import { VO, type Clip, type Word } from "../timeline";

type Phrase = { words: Word[]; from: number; to: number };
/** What a caption needs from a narration line; any film's manifest has these. */
type Line = Pick<Clip, "caption" | "words" | "startFrame">;

/** Splits every narration line into sentence-sized phrases with global frame ranges. */
const phrasesOf = (vo: Record<string, Line>): Phrase[] =>
  Object.values(vo)
    .filter((c) => c.caption)
    .flatMap((c) => {
      const groups: Word[][] = [[]];
      c.words.forEach((w, i) => {
        const cur = groups[groups.length - 1];
        cur.push({ text: w.text, start: c.startFrame + w.start, end: c.startFrame + w.end });
        const last = i === c.words.length - 1;
        const stop = /[.?!:]$/.test(w.text) || (/,$/.test(w.text) && cur.length >= 6);
        // Very short sentences ("Davao.") stay with their neighbours so the caption does not flicker.
        if (!last && stop && cur.length >= 3) groups.push([]);
      });
      return groups
        .filter((gr) => gr.length)
        .map((gr, i, all) => ({ words: gr, from: gr[0].start - 2, to: i + 1 < all.length ? all[i + 1][0].start - 2 : gr[gr.length - 1].end + 16 }));
    });

/**
 * Word-by-word captions, one phrase at a time, for sound-off viewing. Lines marked "caption": false
 * in the spec are carried by the big on-screen type instead. `accent` colours the word being spoken.
 */
export const StoryCaptions: React.FC<{ vo?: Record<string, Line>; accent?: string }> = ({ vo = VO, accent = S.gold }) => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const phrases = React.useMemo(() => phrasesOf(vo), [vo]);
  const p = phrases.find((x) => frame >= x.from && frame < x.to);
  if (!p) return null;
  const o = lerp(frame, [p.from, p.from + 4, p.to - 4, p.to], [0, 1, 1, 0.4]);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, ...(vertical ? { top: 1410 } : { bottom: 54 }), display: "flex", justifyContent: "center", opacity: o, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: vertical ? 960 : 1480,
          padding: vertical ? "16px 28px" : "12px 26px",
          borderRadius: 14,
          background: alpha(S.bg, 0.8),
          border: `1px solid ${S.line}`,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: vertical ? 46 : 40,
          letterSpacing: "-0.01em",
          lineHeight: 1.25,
        }}
      >
        {p.words.map((w, i) => {
          const age = frame - w.start;
          return (
            <span key={i} style={{ opacity: lerp(age, [-1, 2], [0.28, 1]), color: age >= -1 && age < 9 ? accent : S.fg }}>
              {w.text + " "}
            </span>
          );
        })}
      </div>
    </div>
  );
};
