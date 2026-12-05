import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { ChapterFrame } from "../components/ChapterFrame";
import { TiltPanel } from "../components/TiltPanel";
import { enterAt } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

type Seg = { t: string; v?: boolean };

/** Three sentences, no clichés. `v` marks a variable injected from the signal. */
const BODY: Seg[][] = [
  [
    { t: "Elena — saw " },
    { t: "Kestrel Cloud", v: true },
    { t: " is hiring " },
    { t: "4 AEs", v: true },
    { t: " to take outbound from " },
    { t: "2 → 6 reps", v: true },
    { t: "." },
  ],
  [{ t: "New reps usually ramp before pipeline does. We close that gap with outbound triggered by live buying signals." }],
  [{ t: "Worth 15 minutes before they start?" }],
];

const TYPE_SPEED = 1.5; // chars per frame

/** Total typed characters; used by the audio layer to size the keyboard bed. */
export const TYPE_CHARS = BODY.flat().reduce((n, s) => n + s.t.length, 0);
export const TYPE_FRAMES = Math.ceil(TYPE_CHARS / TYPE_SPEED);

const Field: React.FC<{ label: string; at: number; children: React.ReactNode; vertical: boolean }> = ({ label, at, children, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt(frame, fps, at, 12);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontFamily: MONO, fontSize: vertical ? 15 : 13, letterSpacing: "0.18em", color: C.dim }}>{label}</span>
      {frame < at ? (
        <div style={{ height: vertical ? 26 : 22, width: "70%", borderRadius: 4, background: C.surface2 }} />
      ) : (
        <div style={{ opacity: p, transform: `translateY(${(1 - p) * 8}px)`, fontFamily: SANS, fontSize: vertical ? 25 : 21, color: C.fg }}>
          {children}
        </div>
      )}
    </div>
  );
};

const VerifiedBadge: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt(frame, fps, at, 10);
  if (frame < at) return null;
  return (
    <span
      style={{
        marginLeft: 12,
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: MONO,
        fontSize: "0.68em",
        letterSpacing: "0.06em",
        color: C.ok,
        border: `1px solid ${alpha(C.ok, 0.4)}`,
        background: alpha(C.ok, 0.1),
        padding: "3px 9px",
        borderRadius: 999,
        opacity: p,
        transform: `scale(${0.8 + 0.2 * p})`,
        verticalAlign: "middle",
      }}
    >
      Verified Email ✓
    </span>
  );
};

const Variable: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt(frame, fps, at, 8);
  return (
    <span
      style={{
        fontFamily: MONO,
        fontSize: "0.86em",
        color: C.accent,
        background: alpha(C.accent, 0.1 + 0.18 * (1 - p)),
        border: `1px solid ${alpha(C.accent, 0.4)}`,
        borderRadius: 5,
        padding: "1px 7px",
        margin: "0 2px",
        display: "inline-block",
        lineHeight: 1.3,
        transform: `scale(${0.85 + 0.15 * p})`,
        opacity: p,
      }}
    >
      {text}
    </span>
  );
};

const Email: React.FC<{ typeAt: number; vertical: boolean }> = ({ typeAt, vertical }) => {
  const frame = useCurrentFrame();
  const typed = Math.max(0, (frame - typeAt) * TYPE_SPEED);
  let cursor = 0;
  const done = typed >= TYPE_CHARS;
  const caretOn = !done ? true : Math.floor(frame / 15) % 2 === 0;
  let caretPlaced = false;
  const caret = (
    <span
      style={{
        display: "inline-block",
        width: 3,
        height: "1.05em",
        background: C.accent,
        verticalAlign: "-0.15em",
        marginLeft: 2,
        opacity: caretOn ? 1 : 0,
      }}
    />
  );
  return (
    <div style={{ fontFamily: SANS, fontSize: vertical ? 27 : 25, lineHeight: 1.6, color: "#D8D8DD" }}>
      {BODY.map((para, pi) => (
        <p key={pi} style={{ margin: pi === 0 ? 0 : "0.7em 0 0" }}>
          {para.map((seg, si) => {
            const start = cursor;
            cursor += seg.t.length;
            if (typed <= start) {
              if (!caretPlaced && typed > 0) {
                caretPlaced = true;
                return <React.Fragment key={si}>{caret}</React.Fragment>;
              }
              return null;
            }
            const isLast = typed < cursor || (done && pi === BODY.length - 1 && si === para.length - 1);
            const node = seg.v ? (
              <Variable key={si} text={seg.t} at={typeAt + start / TYPE_SPEED} />
            ) : (
              <span key={si}>{seg.t.slice(0, Math.floor(typed - start))}</span>
            );
            if (isLast && !caretPlaced) {
              caretPlaced = true;
              return (
                <React.Fragment key={si}>
                  {node}
                  {caret}
                </React.Fragment>
              );
            }
            return node;
          })}
        </p>
      ))}
      {frame < typeAt && Math.floor(frame / 15) % 2 === 0 ? caret : null}
    </div>
  );
};

/** 840–1200f. 02 / ENRICH — contact card fills with proof, then the email types itself on the signal. */
export const Scene04_Enrich: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();

  const cardAt = 28;
  const verifiedAt = local("enrich", CUES.verified);
  const contextAt = local("enrich", CUES.context);
  const typeAt = local("enrich", CUES.typeStart);
  const typedDone = typeAt + TYPE_FRAMES;
  const footer = enterAt(frame, fps, typedDone + 6, 14);
  const card = enterAt(frame, fps, cardAt, 16);
  const status = frame < typeAt ? "RESEARCHING" : frame < typedDone ? "DRAFTING" : "READY";

  const contact = (
    <div style={{ padding: vertical ? "28px 30px" : "34px 34px", display: "flex", flexDirection: "column", gap: vertical ? 22 : 26 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: card, transform: `translateY(${(1 - card) * 10}px)` }}>
        <div
          style={{
            width: vertical ? 84 : 76,
            height: vertical ? 84 : 76,
            borderRadius: "50%",
            background: C.surface2,
            border: `1px solid ${C.lineStrong}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: vertical ? 30 : 26,
            color: C.fg,
          }}
        >
          EV
        </div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: vertical ? 36 : 32, color: C.fg, letterSpacing: "-0.02em" }}>Elena Vance</div>
          <div style={{ fontFamily: SANS, fontSize: vertical ? 23 : 20, color: C.muted, marginTop: 2 }}>VP of Growth, Kestrel Cloud</div>
        </div>
      </div>
      <Field label="EMAIL" at={verifiedAt} vertical={vertical}>
        <span style={{ fontFamily: MONO, fontSize: "0.9em" }}>elena@kestrel.cloud</span>
        <VerifiedBadge at={verifiedAt + 8} />
      </Field>
      <Field label="CONTEXT" at={contextAt} vertical={vertical}>
        Scaling outbound team from 2 → 6 reps
      </Field>
      <Field label="SIGNAL" at={contextAt + 12} vertical={vertical}>
        Hiring 4 AEs <span style={{ color: C.dim }}>· posted 9d ago</span>
      </Field>
      {!vertical && (
        <Field label="SOURCES" at={contextAt + 24} vertical={vertical}>
          <span style={{ color: C.muted }}>Careers page · LinkedIn · Press release</span>
        </Field>
      )}
    </div>
  );

  const draft = (
    <div style={{ padding: vertical ? "24px 30px 26px" : "30px 38px 30px", display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, fontFamily: MONO, fontSize: vertical ? 18 : 16, color: C.muted, paddingBottom: 18, borderBottom: `1px solid ${C.line}` }}>
        <span>
          <span style={{ color: C.dim }}>TO&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>elena@kestrel.cloud
        </span>
        <span>
          <span style={{ color: C.dim }}>SUBJECT&nbsp;</span>
          <span style={{ color: C.fg }}>4 AEs, one pipeline gap</span>
        </span>
      </div>
      <div style={{ marginTop: 22, flex: 1 }}>
        <Email typeAt={typeAt} vertical={vertical} />
      </div>
      <div
        style={{
          marginTop: 18,
          display: "flex",
          gap: 22,
          fontFamily: MONO,
          fontSize: vertical ? 16 : 14,
          letterSpacing: "0.12em",
          color: C.muted,
          opacity: footer,
        }}
      >
        <span><span style={{ color: C.ok }}>✓</span> 3 SIGNALS CITED</span>
        <span><span style={{ color: C.ok }}>✓</span> 0 TEMPLATES</span>
        <span><span style={{ color: C.ok }}>✓</span> SOURCED</span>
      </div>
    </div>
  );

  return (
    <ChapterFrame index="02" label="ENRICH" headline="Every line grounded in proof.">
      <TiltPanel
        width={vertical ? 936 : 1480}
        delay={12}
        ry={vertical ? -3 : 9}
        title="Kestrel Cloud · Enrichment"
        right={
          <span style={{ color: status === "READY" ? C.ok : C.muted }}>
            {status}
            {status !== "READY" ? ".".repeat(1 + (Math.floor(frame / 8) % 3)) : " ✓"}
          </span>
        }
      >
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", minHeight: vertical ? undefined : 560 }}>
          <div style={{ width: vertical ? "100%" : 520, borderRight: vertical ? undefined : `1px solid ${C.line}`, borderBottom: vertical ? `1px solid ${C.line}` : undefined }}>
            {contact}
          </div>
          <div style={{ flex: 1, minHeight: vertical ? 470 : undefined }}>{draft}</div>
        </div>
      </TiltPanel>
    </ChapterFrame>
  );
};
