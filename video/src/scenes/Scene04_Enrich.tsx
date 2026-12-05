import React from "react";
import { Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { ChapterFrame } from "../components/ChapterFrame";
import { TiltPanel } from "../components/TiltPanel";
import { Stamp } from "../components/fx";
import { EASE, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

const ARMORY_AT = local("enrich", CUES.armory);
const L = (cueGlobal: number) => local("enrich", cueGlobal);

/* ───────────────────────── Dossier ───────────────────────── */

const Field: React.FC<{ label: string; at: number; children: React.ReactNode; vertical: boolean; hot?: boolean }> = ({ label, at, children, vertical, hot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt(frame, fps, at, 10);
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 20, padding: vertical ? "14px 0" : "12px 0", borderBottom: `1px solid ${C.line}` }}>
      <span style={{ width: vertical ? 190 : 210, flexShrink: 0, fontFamily: MONO, fontSize: vertical ? 16 : 14, letterSpacing: "0.2em", color: hot ? C.bad : C.dim }}>{label}</span>
      {frame < at ? (
        <span style={{ height: 20, width: "55%", borderRadius: 4, background: C.surface2 }} />
      ) : (
        <span style={{ opacity: p, transform: `translateX(${(1 - p) * 14}px)`, fontFamily: SANS, fontSize: vertical ? 27 : 24, color: C.fg }}>{children}</span>
      )}
    </div>
  );
};

const Dossier: React.FC = () => {
  const frame = useCurrentFrame(); // scene-local (sequence starts at 0)
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const elenaAt = L(CUES.elena);
  const hiringAt = L(CUES.hiring);
  const inboxAt = L(CUES.inboxField);
  const warAt = L(CUES.warZone);
  const name = enterAt(frame, fps, elenaAt, 8);
  const unread = 147 + Math.max(0, Math.floor((frame - inboxAt) * 0.9));
  const attention = lerp(frame, [warAt, warAt + 40], [1, 0.12]);
  const warFlash = lerp(frame, [warAt, warAt + 12], [1, 0]);
  const exit = lerp(frame, [ARMORY_AT - 6, ARMORY_AT], [0, 1]);
  const scanY = (frame * 5) % 300;

  const photo = (
    <div
      style={{
        position: "relative",
        width: vertical ? 200 : 260,
        height: vertical ? 230 : 300,
        flexShrink: 0,
        background: C.surface2,
        border: `1px solid ${C.lineStrong}`,
        borderRadius: 10,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: vertical ? 76 : 92, color: alpha(C.fg, 0.9), letterSpacing: "-0.02em" }}>EV</span>
      <div style={{ position: "absolute", left: 0, right: 0, top: (scanY / 300) * (vertical ? 230 : 300), height: 2, background: alpha(C.accent, 0.7), boxShadow: `0 0 16px ${C.accent}` }} />
      <div style={{ position: "absolute", left: 10, bottom: 10, fontFamily: MONO, fontSize: vertical ? 14 : 13, letterSpacing: "0.14em", color: frame >= elenaAt ? C.ok : C.dim }}>
        {frame >= elenaAt ? "ID MATCH 98%" : "SCANNING..."}
      </div>
    </div>
  );

  return (
    <div style={{ transform: `translateX(${-exit * 1400}px)`, filter: exit > 0 ? `blur(${exit * 18}px)` : undefined, opacity: 1 - exit * 0.6 }}>
      <TiltPanel
        width={vertical ? 936 : 1400}
        delay={4}
        title="Contact Dossier"
        right={<span style={{ color: C.muted }}>CLEARANCE: <span style={{ color: C.fg }}>REDFOX</span></span>}
      >
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 24 : 40, padding: vertical ? "26px 30px" : "34px 40px" }}>
          <div style={{ display: "flex", gap: 28, alignItems: "flex-end" }}>
            {photo}
            {vertical && (
              <div style={{ opacity: name, transform: `translateY(${(1 - name) * 14}px)` }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: "-0.03em", color: C.fg, lineHeight: 1 }}>Elena Vance</div>
                <div style={{ fontFamily: SANS, fontSize: 26, color: C.muted, marginTop: 8 }}>VP of Growth, Kestrel Cloud</div>
              </div>
            )}
          </div>
          <div style={{ flex: 1 }}>
            {!vertical && (
              <div style={{ opacity: name, transform: `translateY(${(1 - name) * 14}px)`, marginBottom: 14 }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: "-0.03em", color: C.fg, lineHeight: 1 }}>Elena Vance</div>
                <div style={{ fontFamily: SANS, fontSize: 26, color: C.muted, marginTop: 8 }}>VP of Growth, Kestrel Cloud</div>
              </div>
            )}
            <Field label="EMAIL" at={elenaAt + 10} vertical={vertical}>
              <span style={{ fontFamily: MONO, fontSize: "0.88em" }}>elena@kestrel.cloud</span>
              <span style={{ marginLeft: 12, fontFamily: MONO, fontSize: "0.64em", letterSpacing: "0.06em", color: C.ok, border: `1px solid ${alpha(C.ok, 0.4)}`, background: alpha(C.ok, 0.1), padding: "3px 9px", borderRadius: 999, verticalAlign: "middle" }}>
                Verified Email ✓
              </span>
            </Field>
            <Field label="MISSION" at={hiringAt} vertical={vertical}>
              Hiring 4 AEs <span style={{ color: C.muted }}>· outbound 2 → 6 reps</span>
            </Field>
            <Field label="INBOX" at={inboxAt} vertical={vertical} hot={frame >= inboxAt}>
              <span style={{ fontFamily: MONO, fontWeight: 700, color: C.bad, textShadow: warFlash > 0 ? `0 0 ${24 * warFlash}px ${C.bad}` : undefined }}>
                {unread} UNREAD
              </span>
            </Field>
            <Field label="ATTENTION" at={warAt} vertical={vertical} hot>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
                <span style={{ width: vertical ? 260 : 300, height: 10, background: C.line, borderRadius: 5, overflow: "hidden", display: "inline-block" }}>
                  <span style={{ display: "block", width: `${attention * 100}%`, height: "100%", background: C.bad }} />
                </span>
                <span style={{ fontFamily: MONO, color: C.bad }}>{(attention * 3).toFixed(1)} SEC</span>
              </span>
            </Field>
          </div>
        </div>
      </TiltPanel>
    </div>
  );
};

/* ───────────────────────── Armory ───────────────────────── */

type Seg = { t: string; v?: boolean };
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
const TYPE_SPEED = 3.2;
export const TYPE_CHARS = BODY.flat().reduce((n, s) => n + s.t.length, 0);
export const TYPE_FRAMES = Math.ceil(TYPE_CHARS / TYPE_SPEED);
const ROUNDS = ["HIRING 4 AEs", "2 → 6 REPS", "KESTREL CLOUD"];

const Variable: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt(frame, fps, at, 6);
  return (
    <span
      style={{
        fontFamily: MONO,
        fontSize: "0.86em",
        color: C.accent,
        background: alpha(C.accent, 0.1 + 0.25 * (1 - p)),
        border: `1px solid ${alpha(C.accent, 0.45)}`,
        borderRadius: 5,
        padding: "1px 7px",
        margin: "0 2px",
        display: "inline-block",
        lineHeight: 1.3,
        transform: `scale(${0.8 + 0.2 * p})`,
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
  const done = typed >= TYPE_CHARS;
  let cursor = 0;
  let caretPlaced = false;
  const caret = (
    <span style={{ display: "inline-block", width: 3, height: "1.05em", background: C.accent, verticalAlign: "-0.15em", marginLeft: 2, opacity: !done || Math.floor(frame / 15) % 2 === 0 ? 1 : 0 }} />
  );
  return (
    <div style={{ fontFamily: SANS, fontSize: vertical ? 28 : 26, lineHeight: 1.55, color: "#D8D8DD" }}>
      {BODY.map((para, pi) => (
        <p key={pi} style={{ margin: pi === 0 ? 0 : "0.6em 0 0" }}>
          {para.map((seg, si) => {
            const start = cursor;
            cursor += seg.t.length;
            if (typed <= start) return null;
            const isLast = typed < cursor || (done && pi === BODY.length - 1 && si === para.length - 1);
            const node = seg.v ? <Variable key={si} text={seg.t} at={typeAt + start / TYPE_SPEED} /> : <span key={si}>{seg.t.slice(0, Math.floor(typed - start))}</span>;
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
      {typed === 0 && Math.floor(frame / 15) % 2 === 0 ? caret : null}
    </div>
  );
};

const Armory: React.FC = () => {
  const frame = useCurrentFrame(); // local to the armory sequence
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const g = (cueGlobal: number) => L(cueGlobal) - ARMORY_AT;
  const loads = [g(CUES.load1), g(CUES.load2), g(CUES.load3)];
  const typeAt = g(CUES.typeStart);
  const armedAt = g(CUES.armed);
  const enter = lerp(frame, [0, 8], [1, 0], EASE);

  const loadout = (
    <div
      style={{
        width: vertical ? 936 : 440,
        background: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: 16,
        padding: vertical ? "20px 22px" : "24px 26px",
        boxShadow: "0 50px 120px -30px rgba(0,0,0,0.9)",
      }}
    >
      <div style={{ fontFamily: MONO, fontSize: vertical ? 17 : 15, letterSpacing: "0.18em", color: C.muted, marginBottom: 16 }}>
        SIGNAL LOADOUT <span style={{ color: C.dim }}>· {loads.filter((l) => frame >= l).length}/3</span>
      </div>
      <div style={{ display: "flex", flexDirection: vertical ? "row" : "column", gap: 14 }}>
        {ROUNDS.map((r, i) => {
          const at = loads[i];
          const p = enterAt(frame, fps, at, 7);
          const loaded = frame >= at;
          return (
            <div
              key={r}
              style={{
                flex: vertical ? 1 : undefined,
                height: vertical ? 96 : 92,
                borderRadius: 10,
                border: loaded ? `1px solid ${alpha(C.accent, 0.55)}` : `1.5px dashed ${C.lineStrong}`,
                background: loaded ? alpha(C.accent, 0.08) : "transparent",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {loaded && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "0 16px",
                    transform: `translateX(${(1 - p) * -120}%)`,
                  }}
                >
                  <span style={{ width: 4, alignSelf: "stretch", margin: "14px 0", background: C.accent, borderRadius: 2 }} />
                  <span>
                    <div style={{ fontFamily: MONO, fontSize: vertical ? 13 : 13, letterSpacing: "0.2em", color: C.dim }}>SIG 0{i + 1}</div>
                    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: vertical ? 19 : 22, color: C.fg, whiteSpace: "nowrap" }}>{r}</div>
                  </span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 22, color: C.accent }}>✓</span>
                </div>
              )}
              {!loaded && (
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 14, letterSpacing: "0.2em", color: C.dim }}>
                  EMPTY
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const email = (
    <div style={{ position: "relative" }}>
      <TiltPanel width={vertical ? 936 : 900} delay={0} ry={vertical ? -3 : -8} title="Draft · Signal-grounded" right={<span style={{ color: frame >= armedAt ? C.accent : C.muted }}>{frame >= armedAt ? "ARMED" : frame >= typeAt ? "WRITING..." : "STANDBY"}</span>}>
        <div style={{ padding: vertical ? "22px 28px 26px" : "26px 34px 28px", minHeight: vertical ? 470 : 420 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontFamily: MONO, fontSize: vertical ? 18 : 16, color: C.muted, paddingBottom: 16, borderBottom: `1px solid ${C.line}`, marginBottom: 18 }}>
            <span><span style={{ color: C.dim }}>TO&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>elena@kestrel.cloud</span>
            <span><span style={{ color: C.dim }}>SUBJECT&nbsp;</span><span style={{ color: C.fg }}>4 AEs, one pipeline gap</span></span>
          </div>
          <Email typeAt={typeAt} vertical={vertical} />
        </div>
      </TiltPanel>
      <Stamp at={armedAt} text="ARMED" color={C.accent} size={vertical ? 80 : 84} rotate={-8} style={{ left: "72%", top: "78%" }} />
    </div>
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: vertical ? "column" : "row",
        alignItems: vertical ? "center" : "flex-start",
        gap: vertical ? 22 : 40,
        transform: `translateX(${enter * 1400}px)`,
        filter: enter > 0 ? `blur(${enter * 18}px)` : undefined,
      }}
    >
      {loadout}
      {email}
    </div>
  );
};

/** 960–1290f. Meet Elena (dossier) → whip → signals load like rounds, the email writes itself, ARMED. */
export const Scene04_Enrich: React.FC = () => (
  <ChapterFrame index="02" label="ENRICH" headline="Every line grounded in proof.">
    <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Sequence durationInFrames={ARMORY_AT} layout="none" name="Dossier">
        <Dossier />
      </Sequence>
      <Sequence from={ARMORY_AT} layout="none" name="Armory">
        <Armory />
      </Sequence>
    </div>
  </ChapterFrame>
);
