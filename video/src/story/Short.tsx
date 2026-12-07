import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../fonts";
import { alpha } from "../theme";
import { Flashes, shakeAt } from "../components/fx";
import { useLayout } from "../components/layout";
import { StoryCaptions } from "./components/StoryCaptions";
import { Safe } from "./kit";
import { S0_Dream } from "./scenes/S0_Dream";
import { S1_Kid } from "./scenes/S1_Kid";
import { S2_Peso } from "./scenes/S2_Peso";
import { S3_Lockdown } from "./scenes/S3_Lockdown";
import { S4_Allowance } from "./scenes/S4_Allowance";
import { S5_Turn } from "./scenes/S5_Turn";
import { S6_Army } from "./scenes/S6_Army";
import { S7_Close } from "./scenes/S7_Close";
import safeManifest from "./short-safe.manifest.json";
import shortManifest from "./short.manifest.json";
import { FLASHES, HITS, SHAKES } from "./StoryAudio";
import { S } from "./theme";
import { SCENES, at, endOf, type Clip as Line, type SceneId } from "./timeline";

/*
 * The 60-second cuts. Each has its own narration, but no new pictures: it is an EDIT of the main film.
 * Every entry in an edit list plays a stretch of one of the main film's scenes, re-timed so that the
 * beats the new narration names land on the right word. Time is remapped with <Freeze>, which makes a
 * scene render whatever frame it is handed.
 *
 * There are two:
 *   - the full short, which names the places Z lived and Z's age;
 *   - the public-safe short, made for posting. It never shows the map, a place name, an age or a
 *     birthday, a private note, an account handle or a client detail. Only the name "Z" identifies Z.
 */

const SCENE: Record<SceneId, React.FC> = {
  dream: S0_Dream,
  kid: S1_Kid,
  peso: S2_Peso,
  lockdown: S3_Lockdown,
  allowance: S4_Allowance,
  turn: S5_Turn,
  army: S6_Army,
  close: S7_Close,
};

/** [frame in the short, frame inside the source scene]. Between anchors time is stretched evenly. */
type Anchor = [number, number];
type Cut = { name: string; scene: SceneId; anchors: Anchor[] };
type Manifest = { totalFrames: number; vo: unknown; sfx: unknown; music: unknown };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");
const SKIP = new Set(["typing", "ticking", "heartbeat", "riser"]);

function buildShort(manifest: Manifest, safe: boolean) {
  const FRAMES = manifest.totalFrames;
  const VO = manifest.vo as Record<string, Line>;

  /** Frame in the short where a word of its narration starts (or ends). */
  const c = (line: string, word: string, nth = 0, edge: "start" | "end" = "start"): number => {
    const l = VO[line];
    const hit = l?.words.filter((w) => norm(w.text) === norm(word))[nth];
    if (!hit) throw new Error(`Word "${word}" #${nth} is not in short narration line "${line}"`);
    return l.startFrame + hit[edge];
  };

  const honor = at("l6", "honor");
  const alien = at("k3", "alien");

  // ── Opening: the dream, then waking up ────────────────────────────────────────
  const opening: Cut[] = safe
    ? [
        { name: "dream", scene: "dream", anchors: [[0, at("d1") - 4], [c("s1", "best"), at("d2", "best")], [c("s1", "mark"), at("d3", "mark")], [c("s1", "seeing", 0, "end"), at("d3", "seeing", 0, "end") + 6]] },
        // "Real life was different. We moved from city to city." — the pins, never the map
        {
          name: "awake",
          scene: "dream",
          anchors: [
            [c("s2", "Real"), at("d4", "wake")],
            [c("s2", "different"), at("d4", "kid")],
            [c("s2", "moved"), at("d4", "city")],
            [c("s2", "city", 1), at("d4", "Again")],
            [c("s2", "Always") - 2, at("d4", "Again") + 14],
          ],
        },
        // "Always the new kid. Always the alien." — the grid of identical cards
        {
          name: "alien",
          scene: "kid",
          anchors: [
            [c("s2", "Always") - 2, at("k3") - 4],
            [c("s2", "Always", 1) - 2, alien - 4],
            [c("s2", "alien"), alien],
            [c("s3", "So") - 3, at("k3", "same") + 4],
          ],
        },
      ]
    : [
        { name: "dream", scene: "dream", anchors: [[0, at("d1") - 4], [c("s1", "best"), at("d2", "best")], [c("s1", "mark"), at("d3", "mark")], [c("s1", "seeing", 0, "end"), at("d3", "seeing", 0, "end") + 6]] },
        // "Real life was different."
        { name: "awake", scene: "dream", anchors: [[c("s2", "Real"), at("d4", "wake")], [c("s2", "different"), at("d4", "Again")], [c("s2", "Born") - 3, at("d4", "Again") + 14]] },
        // "Born in Saudi Arabia. Then Manila, Jolo, Zamboanga."
        {
          name: "route",
          scene: "kid",
          anchors: [
            [c("s2", "Born") - 3, at("k1", "Saudi") - 8],
            [c("s2", "Saudi"), at("k1", "Saudi")],
            [c("s2", "Manila"), at("k1", "Manila")],
            [c("s2", "Jolo"), at("k1", "Jolo")],
            [c("s2", "Zamboanga"), at("k1", "Zamboanga")],
            [c("s2", "Always") - 2, at("k1", "Zamboanga") + 22],
          ],
        },
        // "Always the new kid."
        { name: "started over", scene: "kid", anchors: [[c("s2", "Always") - 2, at("k2", "Every") - 2], [c("s2", "kid"), at("k2", "over")], [c("s2", "Always", 1) - 2, at("k2", "over") + 16]] },
        // "Always the alien."
        { name: "alien", scene: "kid", anchors: [[c("s2", "Always", 1) - 2, at("k3") - 4], [c("s2", "alien"), alien], [c("s3", "So") - 3, at("k3", "same") + 4]] },
      ];

  // ── Middle: the same in both cuts ─────────────────────────────────────────────
  const middle: Cut[] = [
    // "So I sold things. Candy and toys in grade school."
    { name: "candy", scene: "peso", anchors: [[c("s3", "So") - 3, at("p3", "candy") - 8], [c("s3", "Candy"), at("p3", "candy")], [c("s3", "toys"), at("p3", "toys")], [c("s3", "hooked") - 4, at("p3", "More") + 18]] },
    // "I got hooked on earning my own money."
    { name: "earned", scene: "peso", anchors: [[c("s3", "hooked") - 4, at("p4", "money") - 6], [c("s3", "earning"), at("p4", "nobody")], [c("s3", "money"), at("p4", "earned")], [c("s4", "In") - 3, at("p4", "earned") + 18]] },
    // "In lockdown I got a laptop"
    { name: "laptop", scene: "lockdown", anchors: [[c("s4", "In") - 3, at("l1", "shut") - 6], [c("s4", "lockdown"), at("l1", "shut")], [c("s4", "laptop"), at("l1", "laptop")], [c("s4", "taught") - 3, at("l1", "laptop") + 16]] },
    // "and taught myself to code,"
    { name: "skills", scene: "lockdown", anchors: [[c("s4", "taught") - 3, at("l3", "code") - 8], [c("s4", "myself"), at("l3", "games")], [c("s4", "code"), at("l3", "3D")], [c("s4", "before") - 3, at("l3", "Music") + 10]] },
    // "before ChatGPT."
    { name: "errors", scene: "lockdown", anchors: [[c("s4", "before") - 3, at("l2", "before") + 10], [c("s4", "I", 1) - 3, at("l2", "Just") + 10]] },
    // "I put my allowance into a crypto scam."
    {
      name: "scam",
      scene: "lockdown",
      anchors: [
        [c("s4", "I", 1) - 3, at("l4", "rich") - 8],
        [c("s4", "allowance"), at("l4", "allowance")],
        [c("s4", "crypto"), at("l4", "crypto")],
        [c("s4", "scam"), at("l5", "scam")],
        [c("s4", "I", 2) - 3, at("l5", "scam") + 18],
      ],
    },
    // "I kept my honors."  (stops before the night half of that shot)
    { name: "honors", scene: "lockdown", anchors: [[c("s4", "I", 2) - 3, at("l6", "school") - 8], [c("s4", "honors"), honor + 6], [c("s5", "In") - 3, Math.max(honor + 7, Math.min(honor + 26, at("l6", "night") - 8))]] },
    // "In senior high I skipped lunch to buy domains."
    {
      name: "lunch",
      scene: "allowance",
      anchors: [
        [c("s5", "In") - 3, at("a1", "All") - 4],
        [c("s5", "senior"), at("a1", "lunch")],
        [c("s5", "skipped"), at("a2", "skipped")],
        [c("s5", "domains"), at("a2", "domains")],
        [c("s5", "Most") - 3, at("a2", "Subscriptions") + 10],
      ],
    },
    // "Most of what I built never launched."
    { name: "never launched", scene: "allowance", anchors: [[c("s5", "Most") - 3, at("a3", "never") - 12], [c("s5", "never"), at("a3", "never")], [c("s6", "I") - 3, at("a3", "never") + 18]] },
    // "I didn't stop. I freelanced."
    { name: "paid", scene: "turn", anchors: [[c("s6", "I") - 3, at("t1", "freelance") - 6], [c("s6", "freelanced"), at("t1", "Money")], [c("s6", "One") - 3, at("t1", "Money") + 16]] },
    // "One idea took nine beginnings to ship."
    { name: "nine beginnings", scene: "turn", anchors: [[c("s6", "One") - 3, at("t3", "nine") - 10], [c("s6", "nine"), at("t3", "nine")], [c("s6", "ship"), at("t3", "three") + 6], [c("s6", "That's") - 3, at("t3", "three") + 30]] },
    // "That's Keph."
    { name: "keph", scene: "turn", anchors: [[c("s6", "That's") - 3, at("t5", "Keph") - 8], [c("s6", "Keph"), at("t5", "Keph")], [c("s7", "Now") - 3, at("t5", "live") + 10]] },
    // "Now AI agents exist."
    { name: "agents", scene: "army", anchors: [[c("s7", "Now") - 3, at("r1", "agents") - 14], [c("s7", "agents"), at("r1", "agents")], [c("s7", "exist"), at("r1", "recognized")], [c("s7", "One") - 3, at("r1", "recognized") + 22]] },
    // "One person gives the orders."
    { name: "general", scene: "army", anchors: [[c("s7", "One") - 3, at("r2", "general") - 4], [c("s7", "orders"), at("r2", "Every")], [c("s7", "Software") - 3, at("r2", "purpose") + 10]] },
    // "Software carries them out."
    {
      name: "order",
      scene: "army",
      anchors: [
        [c("s7", "Software") - 3, at("r3", "order") - 14],
        [c("s7", "carries"), at("r3", "order") + 12],
        [c("s7", "them"), at("r3", "carries")],
        [c("s7", "out"), at("r3", "out")],
        [c("s8", "So") - 3, at("r3", "out") + 12],
      ],
    },
    // "So I'm building Redfox Dynamics. The mark from my dreams is its logo."
    {
      name: "redfox",
      scene: "army",
      anchors: [
        [c("s8", "So") - 3, at("r4", "Redfox") - 10],
        [c("s8", "Redfox"), at("r4", "Redfox")],
        [c("s8", "The") - 3, at("r4", "flags") + 10],
        [c("s8", "mark"), at("r5", "mark")],
        [c("s8", "logo"), at("r5", "logo")],
        [c("s9", "I'm") - 3, at("r5", "logo") + 16],
      ],
    },
  ];

  // ── Ending ────────────────────────────────────────────────────────────────────
  const z = at("c2", "Z");
  const ending: Cut[] = [
    safe
      ? // "I'm Z."  (held on the letter; the age and birthday that follow in the main film are never reached)
        { name: "z", scene: "close", anchors: [[c("s9", "I'm") - 3, z - 2], [c("s9", "Z"), z], [c("s9", "This") - 3, Math.min(z + 22, at("c3", "nineteen") - 12)]] }
      : // "I'm Z. I'm nineteen."
        {
          name: "z",
          scene: "close",
          anchors: [
            [c("s9", "I'm") - 3, z - 2],
            [c("s9", "Z"), z],
            [c("s9", "I'm", 1) - 3, at("c3", "nineteen") - 8],
            [c("s9", "nineteen"), at("c3", "nineteen")],
            [c("s9", "This") - 3, at("c3", "December") + 12],
          ],
        },
    // "This is just the beginning of my little empire. I promise."  (runs to the main film's own fade to black)
    {
      name: "beginning",
      scene: "close",
      anchors: [
        [c("s9", "This") - 3, at("c7", "just") - 10],
        [c("s9", "just"), at("c7", "just")],
        [c("s9", "beginning"), at("c7", "beginning")],
        [c("s9", "of"), at("c7", "of")],
        [c("s9", "promise"), at("c7", "promise")],
        [c("s9", "promise", 0, "end") + 12, endOf("c7") + 14],
        [FRAMES, SCENES.close.duration],
      ],
    },
  ];

  const EDL = [...opening, ...middle, ...ending];

  // An edit that runs backwards is a mistake in the lists above, so say which entry it is.
  for (const cut of EDL) {
    cut.anchors.forEach(([t, s], i) => {
      if (i === 0) return;
      const [pt, ps] = cut.anchors[i - 1];
      if (t <= pt || s < ps) throw new Error(`Short cut "${cut.name}"${safe ? " (public-safe)" : ""}: anchor ${i} goes backwards (${pt}→${t} in the short, ${ps}→${s} in the scene)`);
    });
  }

  const startOf = (i: number) => EDL[i].anchors[0][0];
  const endOfCut = (i: number) => (i + 1 < EDL.length ? startOf(i + 1) : FRAMES);

  /** Scene frame shown at short frame `t`. Past the last anchor the scene simply keeps playing. */
  const sourceFrame = (cut: Cut, t: number): number => {
    const a = cut.anchors;
    const last = a[a.length - 1];
    if (t >= last[0]) return last[1] + (t - last[0]);
    return interpolate(t, a.map((x) => x[0]), a.map((x) => x[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };

  /** Where a moment of the main film (global frame) appears in the short, if it does. */
  const toShort = (globalFrame: number): number | null => {
    for (let i = 0; i < EDL.length; i++) {
      const cut = EDL[i];
      const local = globalFrame - SCENES[cut.scene].from;
      if (local < 0 || local >= SCENES[cut.scene].duration) continue;
      for (let t = startOf(i); t < endOfCut(i); t++) {
        if (local >= sourceFrame(cut, t) && local < sourceFrame(cut, t + 1)) return t;
      }
    }
    return null;
  };

  // Sound effects, shakes and flashes follow their pictures into the short. Long or looping effects are
  // left out (they would no longer fit), and repeats that the faster edit bunches together are thinned.
  const hits = HITS.filter((h) => !SKIP.has(h.id))
    .map((h) => ({ ...h, at: toShort(h.at) }))
    .filter((h): h is typeof h & { at: number } => h.at !== null)
    .sort((x, y) => x.at - y.at)
    .filter((h, i, all) => !all.slice(Math.max(0, i - 6), i).some((p) => p.id === h.id && h.at - p.at < 4));
  const shakes = SHAKES.map((x) => ({ ...x, at: toShort(x.at) })).filter((x): x is typeof x & { at: number } => x.at !== null);
  const flashes = FLASHES.map((x) => ({ ...x, at: toShort(x.at) })).filter((x): x is typeof x & { at: number } => x.at !== null);

  const speaking = (frame: number) => {
    let v = 0;
    for (const l of Object.values(VO)) {
      const a = l.startFrame + l.speechStart;
      const b = l.startFrame + l.speechEnd;
      v = Math.max(v, interpolate(frame, [a - 8, a, b + 4, b + 18], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    }
    return v;
  };

  const ShortAudio: React.FC = () => {
    const frame = useCurrentFrame();
    const fade = interpolate(frame, [0, 10, FRAMES - 50, FRAMES - 4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const music = manifest.music as { file: string } | null;
    const sfx = manifest.sfx as Record<string, { file: string; durationFrames: number }>;
    return (
      <>
        {music && <Audio name="Score" src={staticFile(music.file)} volume={(0.52 - 0.34 * speaking(frame)) * fade} />}
        {Object.entries(VO).map(([id, l]) => (
          <Audio key={id} name={`VO ${id}`} from={l.startFrame} src={staticFile(l.file)} volume={1} />
        ))}
        {hits.filter((h) => sfx[h.id]).map((h, i) => (
          <Audio key={i} name={`SFX ${h.id} @${h.at}`} from={h.at} durationInFrames={sfx[h.id].durationFrames} src={staticFile(sfx[h.id].file)} volume={h.volume * 0.85} />
        ))}
      </>
    );
  };

  const ShortChrome: React.FC = () => {
    const frame = useCurrentFrame();
    const { vertical, width } = useLayout();
    const x = vertical ? 60 : 64;
    const y = vertical ? 216 : 50;
    const o = interpolate(frame, [0, 12, FRAMES - 90, FRAMES - 74], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
        <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: vertical ? 24 : 22, letterSpacing: "0.2em", color: S.fg }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, color: S.gold, letterSpacing: 0, fontSize: vertical ? 30 : 28 }}>Z</span>
          <span style={{ width: 1, height: 16, background: S.lineStrong }} />
          <span>THE WRONG MAP</span>
        </div>
        <div style={{ position: "absolute", left: x, top: y + (vertical ? 46 : 42), width: width - x * 2, height: 2, background: alpha(S.fg, 0.08) }}>
          <div style={{ width: `${(frame / FRAMES) * 100}%`, height: 2, background: S.gold, boxShadow: `0 0 10px ${alpha(S.gold, 0.6)}` }} />
        </div>
      </AbsoluteFill>
    );
  };

  const Component: React.FC = () => {
    const frame = useCurrentFrame();
    const shake = shakeAt(frame, shakes);
    const i = Math.max(0, EDL.findIndex((_, k) => frame >= startOf(k) && frame < endOfCut(k)));
    const cut = EDL[i];
    const Scene = SCENE[cut.scene];
    return (
      <Safe.Provider value={safe}>
        <AbsoluteFill style={{ background: S.bg, fontFamily: SANS, color: S.fg, overflow: "hidden" }}>
          <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg)` }}>
            <Freeze key={cut.name} frame={sourceFrame(cut, frame)}>
              <Scene />
            </Freeze>
          </AbsoluteFill>
          <ShortChrome />
          <StoryCaptions vo={VO} />
          <Flashes hits={flashes} />
          <ShortAudio />
        </AbsoluteFill>
      </Safe.Provider>
    );
  };

  return { frames: FRAMES, Component };
}

const FULL = buildShort(shortManifest as unknown as Manifest, false);
const PUBLIC = buildShort(safeManifest as unknown as Manifest, true);

/** The 60-second cut of "The Wrong Map". 1080x1920 (ZShort) and 1920x1080 (ZShortWide). */
export const ZShort = FULL.Component;
export const SHORT_FRAMES: number = FULL.frames;

/** The same, with nothing that identifies Z beyond the name. 1080x1920 (ZShortSafe) and 1920x1080 (ZShortSafeWide). */
export const ZShortSafe = PUBLIC.Component;
export const SHORT_SAFE_FRAMES: number = PUBLIC.frames;
