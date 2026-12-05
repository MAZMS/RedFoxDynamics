import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { ChapterFrame } from "../components/ChapterFrame";
import { PulseDot } from "../components/PulseDot";
import { TiltPanel } from "../components/TiltPanel";
import { EASE, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

const ROWS = [
  { name: "Vektor Logistics", domain: "vektorlogistics.com", signal: "Series A ($14M)", age: "2d ago", score: 94, cue: CUES.row1 },
  { name: "Kestrel Cloud", domain: "kestrel.cloud", signal: "Hiring 4 AEs", age: "9d ago", score: 91, cue: CUES.row2 },
  { name: "Northstar Freight", domain: "northstarfreight.com", signal: "New VP Sales", age: "5d ago", score: 89, cue: CUES.row3 },
];
const LOCK_ROW = 1;

const Skeleton: React.FC<{ w: number; h?: number; frame: number; i: number }> = ({ w, h = 14, frame, i }) => {
  const sweep = ((frame * 2.2 + i * 40) % 300) / 300;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: 4,
        background: `linear-gradient(90deg, ${C.surface2} ${sweep * 100 - 30}%, #1E1E22 ${sweep * 100}%, ${C.surface2} ${sweep * 100 + 30}%)`,
      }}
    />
  );
};

/** 480–840f. 01 / RECON — a live signal feed fills in on the narration, then locks onto Kestrel Cloud. */
export const Scene03_Recon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();

  const lockAt = local("recon", CUES.lock);
  const lock = enterAt(frame, fps, lockAt, 14);
  const cursorP = lerp(frame, [lockAt - 26, lockAt - 2], [0, 1], EASE);
  const scanStart = local("recon", CUES.scan);
  const lastRow = local("recon", CUES.row3);
  const scanned = Math.round(lerp(frame, [scanStart, lastRow + 10], [0, 12408]));

  const panelW = vertical ? 936 : 1380;
  const rowH = vertical ? 170 : 124;
  const pad = vertical ? 28 : 30;

  return (
    <ChapterFrame index="01" label="RECON" headline="Track who is moving.">
      <TiltPanel
        width={panelW}
        delay={14}
        title="Live Signal Feed"
        right={
          <>
            <PulseDot size={9} />
            <span style={{ color: C.fg }}>Live</span>
            <span style={{ color: C.dim }}>·</span>
            <span>{frame >= local("recon", CUES.row3) ? "3 new" : "scanning"}</span>
          </>
        }
      >
        {!vertical && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 430px 220px",
              padding: `16px ${pad}px 12px ${pad + 34}px`,
              fontFamily: MONO,
              fontSize: 13,
              letterSpacing: "0.18em",
              color: C.dim,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <span>ACCOUNT</span>
            <span>TRIGGER</span>
            <span style={{ textAlign: "right" }}>INTENT SCORE</span>
          </div>
        )}
        <div style={{ position: "relative" }}>
          {ROWS.map((row, i) => {
            const at = local("recon", row.cue);
            const p = enterAt(frame, fps, at, 14);
            const shown = frame >= at;
            const score = Math.round(lerp(frame, [at, at + 20], [0, row.score], EASE));
            const isLock = i === LOCK_ROW;
            const dimOthers = !isLock ? 1 - lock * 0.62 : 1;
            const hot = isLock ? lock : 0;
            const scoreColor = hot > 0.5 ? C.accent : C.fg;
            return (
              <div
                key={row.name}
                style={{
                  position: "relative",
                  height: rowH,
                  padding: `0 ${pad}px`,
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  borderBottom: i < ROWS.length - 1 ? `1px solid ${C.line}` : undefined,
                  background: hot ? alpha(C.accent, 0.05 * hot) : undefined,
                  opacity: dimOthers,
                }}
              >
                {!shown ? (
                  <div style={{ display: "flex", gap: 24, alignItems: "center", width: "100%" }}>
                    <Skeleton w={12} h={12} frame={frame} i={i} />
                    <Skeleton w={vertical ? 300 : 280} frame={frame} i={i} />
                    <div style={{ flex: 1 }} />
                    <Skeleton w={vertical ? 120 : 220} frame={frame} i={i} />
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                      width: "100%",
                      opacity: p,
                      transform: `translateX(${(1 - p) * -24}px)`,
                    }}
                  >
                    <PulseDot size={11} offset={i * 11} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: SANS, fontSize: vertical ? 40 : 33, fontWeight: 600, color: C.fg, letterSpacing: "-0.01em" }}>
                        {row.name}
                      </div>
                      {vertical ? (
                        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12 }}>
                          <SignalChip text={row.signal} vertical />
                          <span style={{ fontFamily: MONO, fontSize: 19, color: C.dim }}>{row.age}</span>
                        </div>
                      ) : (
                        <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 16, color: C.dim }}>{row.domain}</div>
                      )}
                    </div>
                    {!vertical && (
                      <div style={{ width: 430, display: "flex", alignItems: "center", gap: 14 }}>
                        <SignalChip text={row.signal} />
                        <span style={{ fontFamily: MONO, fontSize: 15, color: C.dim }}>{row.age}</span>
                      </div>
                    )}
                    <div style={{ width: vertical ? 150 : 220, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
                      <span style={{ fontFamily: MONO, fontSize: vertical ? 58 : 48, fontWeight: 500, color: scoreColor, lineHeight: 1 }}>
                        {score}
                      </span>
                      <div style={{ width: vertical ? 130 : 180, height: 3, background: C.line, borderRadius: 2 }}>
                        <div style={{ width: `${score}%`, height: "100%", borderRadius: 2, background: hot > 0.5 ? C.accent : "#9A9AA3" }} />
                      </div>
                    </div>
                  </div>
                )}
                {isLock && lock > 0 && <LockRing p={lock} />}
              </div>
            );
          })}
          {/* Cursor glides in and clicks the lock */}
          {cursorP > 0 && (
            <Cursor
              x={lerp(cursorP, [0, 1], [panelW * 0.92, panelW * (vertical ? 0.42 : 0.3)])}
              y={lerp(cursorP, [0, 1], [rowH * 3.3, rowH * 1.55])}
              pressed={frame >= lockAt && frame < lockAt + 5}
            />
          )}
        </div>
        <div
          style={{
            padding: `14px ${pad}px`,
            borderTop: `1px solid ${C.line}`,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: MONO,
            fontSize: vertical ? 18 : 15,
            letterSpacing: "0.14em",
            color: C.dim,
          }}
        >
          <span>SCANNED {scanned.toLocaleString("en-US")} ACCOUNTS</span>
          <span style={{ color: lock > 0.5 ? C.accent : C.dim }}>{lock > 0.5 ? "TARGET LOCKED · KESTREL CLOUD" : "THRESHOLD ≥ 85"}</span>
        </div>
      </TiltPanel>
    </ChapterFrame>
  );
};

const SignalChip: React.FC<{ text: string; vertical?: boolean }> = ({ text, vertical }) => (
  <span
    style={{
      fontFamily: MONO,
      fontSize: vertical ? 21 : 18,
      color: C.fg,
      padding: "7px 12px",
      border: `1px solid ${C.lineStrong}`,
      background: C.surface2,
      borderRadius: 6,
      whiteSpace: "nowrap",
    }}
  >
    <span style={{ color: C.muted }}>Signal: </span>
    {text}
  </span>
);

/** Fire-control style corner brackets that snap from wide to tight around the locked row. */
const LockRing: React.FC<{ p: number }> = ({ p }) => {
  const grow = (1 - p) * 22;
  const arm = 24;
  const s = `2px solid ${C.accent}`;
  const corner = (pos: React.CSSProperties, b: React.CSSProperties) => (
    <span style={{ position: "absolute", width: arm, height: arm, ...pos, ...b }} />
  );
  return (
    <div style={{ position: "absolute", top: 4 - grow, bottom: 4 - grow, left: 8 - grow, right: 8 - grow, opacity: p, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, border: `1px solid ${alpha(C.accent, 0.35)}`, borderRadius: 4 }} />
      {corner({ left: 0, top: 0 }, { borderLeft: s, borderTop: s })}
      {corner({ right: 0, top: 0 }, { borderRight: s, borderTop: s })}
      {corner({ left: 0, bottom: 0 }, { borderLeft: s, borderBottom: s })}
      {corner({ right: 0, bottom: 0 }, { borderRight: s, borderBottom: s })}
    </div>
  );
};

const Cursor: React.FC<{ x: number; y: number; pressed: boolean }> = ({ x, y, pressed }) => (
  <svg
    width={30}
    height={30}
    viewBox="0 0 24 24"
    style={{ position: "absolute", left: x, top: y, transform: `scale(${pressed ? 0.86 : 1})`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))", zIndex: 5 }}
  >
    <path d="M4 2 L4 19 L8.5 14.8 L11.4 21.5 L14.2 20.3 L11.3 13.7 L17.5 13.7 Z" fill={C.fg} stroke={C.bg} strokeWidth={1.2} strokeLinejoin="round" />
  </svg>
);
