import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SANS } from "../../fonts";
import { useLayout } from "../../components/layout";
import { type Point } from "../../shots/edit";
import { ShotPlayer } from "../../shots/ShotPlayer";
import { StoryCaptions } from "../components/StoryCaptions";
import { S } from "../theme";
import { clipFor, makeCuts } from "./edit";
import { BigZ, DreamMark, Footer, Grade, LogoMark } from "./parts";
import { FPS, SAFE } from "./timeline";

/*
 * The public-safe short of "The Wrong Map", anime cut: 55 seconds, made for posting. Its narration
 * (founder-story/short-safe.spec.json) names nothing that identifies Z beyond the name "Z", and its
 * picture is an edit of the film's shots that keeps to the same rule: no place that can be told
 * apart, no family, no school, no notes, no handles. Check any shot added here against the list in
 * founder-story/SCRIPT.md.
 */

const { g, vo, sfx, music, total } = SAFE;

const POINTS: Point[] = [
  // "When I was a kid, I kept having the same dream. I was the best version of myself. And there was a mark I kept seeing."
  ["lake", 0],
  ["goldfigure", g("s1", "I", 2) - 3],
  ["starmark", g("s1", "And") - 3],
  // "Real life was different. We moved from city to city. Always the new kid. Always the alien."
  ["wake", g("s2") - 4],
  ["capital", g("s2", "We") - 3],
  ["corridor", g("s2", "Always") - 3],
  ["oddmap", g("s2", "Always", 1) - 3],
  // "So I sold things. Candy and toys in grade school. I got hooked on earning my own money."
  ["selling", g("s3") - 4],
  ["coin", g("s3", "I", 1) - 3],
  // "In lockdown I got a laptop and taught myself to code, before ChatGPT. I put my allowance into a crypto scam. I kept my honors."
  ["laptop", g("s4") - 4],
  ["making", g("s4", "taught") - 3],
  ["chart", g("s4", "I", 1) - 3],
  ["scam", g("s4", "scam") - 5],
  ["honors", g("s4", "I", 2) - 3],
  // "In senior high I skipped lunch to buy domains. Most of what I built never launched."
  ["tray", g("s5") - 4],
  ["shelf", g("s5", "Most") - 3],
  // "I didn't stop. I freelanced. One idea took nine beginnings to ship. That's Keph."
  ["freelance", g("s6") - 4],
  ["restarts", g("s6", "One") - 3],
  ["onelight", g("s6", "That's") - 3],
  // "Now AI agents exist. One person gives the orders. Software carries them out."
  ["agents", g("s7") - 4],
  ["wartable", g("s7", "One") - 3],
  ["unit", g("s7", "Software") - 3],
  // "So I'm building Redfox Dynamics. The mark from my dreams is its logo."
  ["fog-company", g("s8") - 3, { start: 0.6 }],
  ["starmark", g("s8", "The") - 3, { start: 2 }],
  // "I'm Z. This is just the beginning of my little empire. I promise."
  ["stage", g("s9") - 4],
  ["sunrise", g("s9", "This") - 4],
];

const CUTS = makeCuts(POINTS, total, { stretch: true });
const nth = (shot: string, n = 0) => CUTS.filter((c) => c.shot === shot)[n];
const logo = nth("starmark", 1);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const HITS: { at: number; id: string; volume: number }[] = [
  { at: g("s1", "mark"), id: "bell", volume: 0.35 },
  { at: g("s2") - 2, id: "impact", volume: 0.45 },
  { at: g("s3", "money"), id: "coin", volume: 0.45 },
  { at: g("s4", "scam"), id: "impact", volume: 0.55 },
  { at: g("s6", "Keph"), id: "shimmer", volume: 0.35 },
  { at: g("s8", "logo"), id: "hit", volume: 0.6 },
  { at: g("s8", "logo"), id: "shockwave", volume: 0.45 },
  { at: g("s9", "Z"), id: "boom", volume: 0.5 },
  { at: g("s9", "promise") - 3, id: "bell", volume: 0.4 },
];

const ShortAudio: React.FC = () => {
  const frame = useCurrentFrame();
  let speaking = 0;
  for (const l of Object.values(vo)) {
    const a = l.startFrame + l.speechStart;
    const b = l.startFrame + l.speechEnd;
    speaking = Math.max(speaking, interpolate(frame, [a - 6, a, b + 3, b + 14], [0, 1, 1, 0], clamp));
  }
  const fade = interpolate(frame, [0, 8, total - 40, total - 3], [0, 1, 1, 0], clamp);
  return (
    <>
      {music && <Audio name="Score" src={staticFile(music.file)} volume={(0.52 - 0.34 * speaking) * fade} />}
      {Object.entries(vo).map(([id, l]) => (
        <Audio key={id} name={`VO ${id}`} from={l.startFrame} src={staticFile(l.file)} volume={1} />
      ))}
      {HITS.filter((h) => sfx[h.id]).map((h, i) => (
        <Audio key={i} name={`SFX ${h.id} @${h.at}`} from={h.at} durationInFrames={sfx[h.id].durationFrames} src={staticFile(sfx[h.id].file)} volume={h.volume} />
      ))}
    </>
  );
};

/** Where to find Redfox, once the last line has been said. */
const End: React.FC = () => {
  const { vertical } = useLayout();
  const line = vo.s9;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: vertical ? 420 : 70, display: "flex", justifyContent: "center" }}>
      <Footer at={line.startFrame + line.speechEnd + 10} />
    </div>
  );
};

/** 1080x1920 (ZShortSafeAnime) and 1920x1080 (ZShortSafeAnimeWide). */
export const ZShortSafeAnime: React.FC = () => (
  <AbsoluteFill style={{ background: S.bg, fontFamily: SANS, color: S.fg, overflow: "hidden" }}>
    {CUTS.map((c, i) => (
      <Sequence key={i} name={c.shot} from={c.from} durationInFrames={c.to - c.from}>
        <ShotPlayer cut={c} clipFor={clipFor} fps={FPS} />
      </Sequence>
    ))}
    <Grade from={0} total={total} fadeIn={10} />
    <DreamMark from={g("s1", "mark")} drawn={g("s1", "seeing", 0, "end")} to={nth("wake").from} />
    <LogoMark from={logo.from} to={logo.to} on={g("s8", "logo")} />
    <BigZ from={g("s9") - 4} to={nth("sunrise").from} on={g("s9", "Z")} />
    <End />
    <StoryCaptions vo={vo} />
    <ShortAudio />
  </AbsoluteFill>
);
export const SHORT_SAFE_ANIME_FRAMES = total;
