import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { KineticWords } from "../../components/Kinetic";
import { enterAt, lerp } from "../../components/anim";
import { useLayout } from "../../components/layout";
import { ShotPlayer } from "../../shots/ShotPlayer";
import { StoryCaptions } from "../components/StoryCaptions";
import { S } from "../theme";
import { AnimeAudio } from "./AnimeAudio";
import { CHAPTERS, CUTS, HOOK_END, TITLE_AT, clipFor, cut } from "./edit";
import { BigZ, DreamMark, Footer, Grade, LogoMark, shadow } from "./parts";
import { FPS, STORY } from "./timeline";

/*
 * "The Wrong Map", the anime cut. The same narration, score and timing as the original film
 * (src/story/Story.tsx), but the picture is generated anime footage cut to the voice (edit.ts), in
 * which the main character's face is never seen.
 *
 * Type appears only where the original film let type carry a line: the six opening numbers, the
 * title, the mark from the dream, "THE ARMY IS REAL.", the "Z", "IT WAS MINE." and the end card.
 *
 * This cut names Z's full name, birthday, family and cities in its narration. It is private; the
 * public-safe short (ShortAnime.tsx) is the one made for posting.
 */

const { g, scenes, vo, total } = STORY;

/** Six facts, one per beat, on black, before the dream. */
const HOOK: [string, string][] = [
  ["19", "years old"],
  ["4", "homes"],
  ["45", "repositories"],
  ["14,818", "contributions this year"],
  ["0", "employees"],
  ["1", "army"],
];
const hookAt = (i: number) => Math.round(((4 + i * 13) * FPS) / 30);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  if (frame >= HOOK_END) return null;
  let i = -1;
  HOOK.forEach((_, k) => {
    if (frame >= hookAt(k)) i = k;
  });
  if (i < 0) return <AbsoluteFill style={{ background: S.bg }} />;
  const t = frame - hookAt(i);
  const [n, label] = HOOK[i];
  return (
    <AbsoluteFill style={{ background: S.bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${lerp(t, [0, 4], [1.18, 1])})`, opacity: lerp(t, [0, 2], [0, 1]), textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 260 : 300, lineHeight: 1, letterSpacing: "-0.05em", color: S.gold, textShadow: `0 0 60px ${alpha(S.gold, 0.35)}` }}>{n}</div>
        <div style={{ marginTop: 28, fontFamily: MONO, fontSize: vertical ? 34 : 32, letterSpacing: "0.32em", textTransform: "uppercase", color: S.fg }}>{label}</div>
      </div>
    </AbsoluteFill>
  );
};

const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const end = scenes.kid.from;
  if (frame < TITLE_AT || frame >= end) return null;
  const t = frame - TITLE_AT;
  const o = lerp(frame, [TITLE_AT, TITLE_AT + 6, end - 6, end], [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{ background: S.bg, opacity: o, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 30 : 24 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 220 : 200, lineHeight: 1, color: S.gold, transform: `scale(${0.9 + 0.1 * enterAt(t, fps, 2, 14)})`, textShadow: `0 0 60px ${alpha(S.gold, 0.35)}` }}>Z</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: vertical ? 70 : 76, letterSpacing: "0.12em", color: S.fg, opacity: enterAt(t, fps, 8, 14) }}>THE WRONG MAP</div>
        <div style={{ fontFamily: MONO, fontSize: vertical ? 26 : 24, letterSpacing: "0.34em", color: S.muted, opacity: enterAt(t, fps, 16, 14) }}>AN ORIGIN STORY</div>
      </div>
    </AbsoluteFill>
  );
};

/** "01 · THE NEW KID", shown small as each chapter opens. */
const Chapter: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const c = CHAPTERS.find((x) => frame >= scenes[x.scene].from + 4 && frame < scenes[x.scene].from + 4 + 84);
  if (!c) return null;
  const t = frame - scenes[c.scene].from - 4;
  return (
    <div style={{ position: "absolute", left: vertical ? 60 : 64, top: vertical ? 216 : 50, display: "flex", alignItems: "center", gap: 14, opacity: lerp(t, [0, 10, 70, 84], [0, 1, 1, 0]), fontFamily: MONO, fontSize: vertical ? 24 : 22, letterSpacing: "0.22em", color: S.fg, textShadow: shadow }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, letterSpacing: 0, fontSize: vertical ? 30 : 28, color: S.gold }}>Z</span>
      <span style={{ width: 1, height: 16, background: S.lineStrong }} />
      <span style={{ color: S.muted }}>{c.n}</span>
      <span>{c.name}</span>
    </div>
  );
};

/** Two lines the original film gave to type instead of captions. */
const BigType: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const box: React.CSSProperties = { position: "absolute", left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", textShadow: shadow };
  const within = (line: string, pad = 14) => frame >= vo[line].startFrame + vo[line].speechStart - 4 && frame < vo[line].startFrame + vo[line].speechEnd + pad;

  if (within("r6", 24)) {
    const words = [
      { text: "THE", at: g("r6", "the", 1) },
      { text: "ARMY", at: g("r6", "army"), breakAfter: true },
      { text: "IS", at: g("r6", "is") },
      { text: "REAL.", at: g("r6", "real"), color: S.fox },
    ];
    return (
      <div style={{ ...box, top: vertical ? 1040 : 640 }}>
        <KineticWords words={words} size={150} weight={800} lineHeight={0.98} />
      </div>
    );
  }
  if (within("c6", 20)) {
    return (
      <div style={{ ...box, top: vertical ? 1100 : 700, gap: 14 }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: vertical ? 54 : 50, color: S.fg, opacity: enterAt(frame, fps, g("c6", "It"), 10) }}>It wasn't wrong.</div>
        <KineticWords words={[{ text: "IT", at: g("c6", "It", 1) }, { text: "WAS", at: g("c6", "was") }, { text: "MINE.", at: g("c6", "mine"), color: S.gold }]} size={130} weight={800} />
      </div>
    );
  }
  return null;
};

/** "This is just the beginning of my little empire. I promise." over the sunrise, then where to find Redfox. */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const from = g("c7") - 4;
  if (frame < from) return null;
  const line = vo.c7;
  const words = line.words.map((w) => ({ text: w.text, at: line.startFrame + w.start }));
  const promise = words.findIndex((w) => /^I$/i.test(w.text));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: vertical ? 560 : 120, textShadow: shadow }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${alpha(S.bg, 0)} 35%, ${alpha(S.bg, 0.72)} 100%)`, opacity: lerp(frame, [from, from + 20], [0, 1]) }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 26 : 20 }}>
        <KineticWords words={words.slice(0, promise)} size={vertical ? 64 : 62} weight={700} maxWidth={vertical ? 900 : 1200} lineHeight={1.12} />
        <KineticWords words={words.slice(promise).map((w) => ({ ...w, color: S.gold }))} size={vertical ? 64 : 62} weight={700} />
        <div style={{ marginTop: vertical ? 40 : 30 }}>
          <Footer at={line.startFrame + line.speechEnd + 12} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const logo = cut("starmark", 1);

/** The anime cut. 1920x1080 (ZStoryAnime) and 1080x1920 (ZStoryAnimeVertical). */
export const ZStoryAnime: React.FC = () => (
  <AbsoluteFill style={{ background: S.bg, fontFamily: SANS, color: S.fg, overflow: "hidden" }}>
    {CUTS.map((c, i) => (
      <Sequence key={i} name={c.shot} from={c.from} durationInFrames={c.to - c.from}>
        <ShotPlayer cut={c} clipFor={clipFor} fps={FPS} />
      </Sequence>
    ))}
    <Grade from={HOOK_END} total={total} />
    <Hook />
    <DreamMark from={g("d3", "mark")} drawn={g("d3", "seeing", 0, "end")} to={cut("wake").from} />
    <LogoMark from={logo.from} to={logo.to} on={g("r5", "logo")} />
    <Chapter />
    <BigType />
    <BigZ from={g("c2") - 4} to={cut("candle").from} on={g("c2", "Z")} label="CALL ME" labelAt={g("c2", "call")} />
    <EndCard />
    <TitleCard />
    <StoryCaptions vo={vo} />
    <AnimeAudio />
  </AbsoluteFill>
);
