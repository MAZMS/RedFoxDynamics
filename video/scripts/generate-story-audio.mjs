#!/usr/bin/env node
// Audio for the founder-story film ("The Wrong Map"). Narration is generated with the ElevenLabs API
// in Z's cloned voice, and the film's timeline is DERIVED from the narration: every line starts a set
// pause after the previous one ends, so scenes always fit the voice and nothing needs hand-timing.
//
//   npm run story:audio                     narration + sfx; keeps the existing music if any
//   npm run story:audio -- --music          also (re)generate the score to the current timeline
//   npm run story:audio -- --redo=k1,p3     regenerate specific lines (or sfx:coin)
//   npm run story:audio -- --dry            lay out the timeline from cached audio, no API calls
//   npm run story:audio -- --cut=short      the 60-second cut (founder-story/short.spec.json)
//   npm run fog:audio                       "Fog of War" (--film=film: fog-of-war/film.spec.json,
//                                           a stock narrator, src/fog/film.manifest.json)
//
// Reads founder-story/story.spec.json, writes public/audio/story/** and src/story/manifest.json.
// Zero npm dependencies: Node >= 20.12. Uses a system ffmpeg (if present) to level the narration.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.elevenlabs.io";
const STORY_MANIFEST = join(ROOT, "src/story/manifest.json");
const LAUNCH_MANIFEST = join(ROOT, "src/audio/manifest.json");

const args = process.argv.slice(2);
// --cut=short builds the 60-second cut: its own spec, manifest and audio folder.
const CUT = (args.find((a) => a.startsWith("--cut=")) ?? "--cut=story").slice(6);
// --film=film builds "Fog of War" (fog-of-war/<name>.spec.json), a separate film with the same method.
const FILM = (args.find((a) => a.startsWith("--film=")) ?? "--film=").slice(7);
const MAIN = !FILM && CUT === "story";
const SPEC_PATH = join(ROOT, FILM ? `fog-of-war/${FILM}.spec.json` : MAIN ? "founder-story/story.spec.json" : `founder-story/${CUT}.spec.json`);
const MANIFEST_PATH = FILM ? join(ROOT, `src/fog/${FILM}.manifest.json`) : MAIN ? STORY_MANIFEST : join(ROOT, `src/story/${CUT}.manifest.json`);
const AUDIO = FILM ? `audio/fog-${FILM}` : MAIN ? "audio/story" : `audio/story-${CUT}`;
const DRY = args.includes("--dry");
const MUSIC = args.includes("--music");
const REDO = new Set((args.find((a) => a.startsWith("--redo=")) ?? "--redo=").slice(7).split(",").filter(Boolean));

if (existsSync(join(ROOT, ".env"))) process.loadEnvFile(join(ROOT, ".env"));
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY && !DRY) {
  console.error("ELEVENLABS_API_KEY is not set. Copy .env.example to .env and add your key.");
  process.exit(1);
}

const spec = JSON.parse(readFileSync(SPEC_PATH, "utf8"));
const FPS = spec.fps;
const previous = existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) : {};

const hash = (obj) => createHash("sha256").update(JSON.stringify(obj)).digest("hex").slice(0, 16);
const toFrame = (seconds) => Math.round(seconds * FPS);
const pub = (rel) => join(ROOT, "public", rel);
const outPath = (rel) => {
  mkdirSync(dirname(pub(rel)), { recursive: true });
  return pub(rel);
};
const HAS_FFMPEG = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" }).status === 0;

async function api(path, body, { json = false } = {}) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return json ? res.json() : Buffer.from(await res.arrayBuffer());
    const text = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      console.warn(`  ${res.status} on ${path}, retrying (${attempt}/3)...`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      continue;
    }
    const err = new Error(`${res.status} ${path}: ${text.slice(0, 500)}`);
    err.status = res.status;
    throw err;
  }
}

async function credits() {
  if (DRY) return null;
  const res = await fetch(`${API}/v1/user/subscription`, { headers: { "xi-api-key": KEY } });
  if (!res.ok) return null;
  const j = await res.json();
  return { used: j.character_count, limit: j.character_limit };
}

/** Spoken words with frame timings relative to the clip start. Audio tags like [softly] are skipped. */
function wordsFromAlignment(al, tempo = 1) {
  const words = [];
  let cur = null;
  let inTag = false;
  al.characters.forEach((ch, i) => {
    if (ch === "[") inTag = true;
    if (inTag) {
      if (ch === "]") inTag = false;
      return;
    }
    if (/\s/.test(ch)) {
      if (cur) words.push(cur);
      cur = null;
      return;
    }
    const t0 = al.character_start_times_seconds[i];
    const t1 = al.character_end_times_seconds[i];
    if (!cur) cur = { text: "", start: t0, end: t1 };
    cur.text += ch;
    if (/[\p{L}\p{N}]/u.test(ch)) cur.end = t1;
  });
  if (cur) words.push(cur);
  const swap = spec.swap ?? {};
  return words
    .filter((w) => /[\p{L}\p{N}]/u.test(w.text))
    .map((w) => {
      // Phonetic respellings used for pronunciation ("Holo") are shown with their real spelling ("Jolo").
      const bare = w.text.replace(/[^\p{L}\p{N}'-]/gu, "");
      const text = swap[bare] ? w.text.replace(bare, swap[bare]) : w.text;
      return { text, start: toFrame(w.start / tempo), end: toFrame(w.end / tempo) };
    });
}

/**
 * Raw clip → final clip: pitch-preserving tempo change (spec.tempo, or per line) and levelling to a
 * common loudness, so separately generated lines sit together. Word timings are scaled to match.
 */
function finalize(raw, file, tempo) {
  if (!HAS_FFMPEG) {
    copyFileSync(raw, file);
    return 1;
  }
  const probe = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", raw, "-af", "loudnorm=I=-18:TP=-2:LRA=11:print_format=json", "-f", "null", "-"], { encoding: "utf8" });
  const log = probe.stderr ?? "";
  let gain = 0;
  try {
    const inI = Number(JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1)).input_i);
    if (Number.isFinite(inI)) gain = Math.max(-12, Math.min(12, -18 - inI));
  } catch {
    /* keep the clip's own level */
  }
  const af = `atempo=${tempo},volume=${gain.toFixed(2)}dB,alimiter=limit=0.89`;
  const res = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", af, "-c:a", "libmp3lame", "-b:a", "160k", file]);
  if (res.status !== 0) {
    console.warn(`  ffmpeg failed for ${file}; using the raw clip`);
    copyFileSync(raw, file);
    return 1;
  }
  return tempo;
}

/** Integrated loudness of a file in LUFS, or null if it cannot be measured. */
function loudness(file) {
  const probe = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "loudnorm=print_format=json", "-f", "null", "-"], { encoding: "utf8" });
  const log = probe.stderr ?? "";
  try {
    const inI = Number(JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1)).input_i);
    return Number.isFinite(inI) ? inI : null;
  } catch {
    return null;
  }
}

/**
 * Generated sound effects come back at very different levels (a flare at -40 LUFS, hooves at -21).
 * An effect with a "level" in the spec is brought to that loudness, so mix volumes mean something.
 */
function levelTo(raw, file, target) {
  const inI = HAS_FFMPEG ? loudness(raw) : null;
  if (inI === null) return copyFileSync(raw, file);
  const gain = Math.max(-20, Math.min(30, target - inI));
  const res = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89`, "-c:a", "libmp3lame", "-b:a", "160k", file]);
  if (res.status !== 0) copyFileSync(raw, file);
}

const allLines =spec.scenes.flatMap((s) => s.lines.map((l) => ({ ...l, scene: s.id })));
const display = (text) => {
  let t = text.replace(/\[[^\]]*\]\s*/g, "");
  for (const [from, to] of Object.entries(spec.swap ?? {})) t = t.replaceAll(from, to);
  return t;
};

async function generateVo() {
  const voice = spec.voice;
  const out = {};
  for (const [i, line] of allLines.entries()) {
    const file = `${AUDIO}/vo/${line.id}.mp3`;
    const rawFile = `${AUDIO}/vo/raw/${line.id}.mp3`;
    const alignFile = `${AUDIO}/vo/raw/${line.id}.alignment.json`;
    const settings = { ...voice.settings, ...(line.speed ? { speed: line.speed } : {}) };
    const h = hash({ text: line.text, voice: voice.voiceId, model: voice.modelId, s: settings, f: voice.outputFormat });
    const prev = previous.vo?.[line.id];
    const cached = !REDO.has(line.id) && (prev?.hash === h || DRY) && existsSync(pub(rawFile)) && existsSync(pub(alignFile));
    let alignment;
    if (cached) {
      alignment = JSON.parse(readFileSync(pub(alignFile), "utf8"));
    } else {
      if (DRY) throw new Error(`--dry needs cached audio; ${line.id} is missing or changed`);
      const body = { text: line.text, model_id: voice.modelId, voice_settings: settings };
      const withContext = { ...body, previous_text: allLines[i - 1]?.text, next_text: allLines[i + 1]?.text };
      const path = `/v1/text-to-speech/${voice.voiceId}/with-timestamps?output_format=${voice.outputFormat}`;
      let res;
      try {
        res = await api(path, withContext, { json: true });
      } catch (err) {
        if (err.status !== 400 && err.status !== 422) throw err;
        res = await api(path, body, { json: true }); // some models reject continuity hints
      }
      alignment = res.alignment;
      writeFileSync(outPath(rawFile), Buffer.from(res.audio_base64, "base64"));
      writeFileSync(outPath(alignFile), JSON.stringify(alignment));
    }
    const wantTempo = line.tempo ?? spec.tempo ?? 1;
    const tempo = cached && prev?.tempo === wantTempo && existsSync(pub(file)) ? wantTempo : finalize(pub(rawFile), outPath(file), wantTempo);
    const words = wordsFromAlignment(alignment, tempo);
    out[line.id] = {
      file,
      hash: h,
      tempo,
      scene: line.scene,
      caption: line.caption !== false,
      text: display(line.text),
      startFrame: 0,
      speechStart: words[0]?.start ?? 0,
      speechEnd: words.at(-1)?.end ?? 0,
      words,
    };
    console.log(`  vo  ${line.id.padEnd(4)} ${((out[line.id].speechEnd - out[line.id].speechStart) / FPS).toFixed(2).padStart(6)}s  ${cached ? "cached" : "generated"}`);
  }
  return out;
}

/** Places every line after the previous one and derives scene boundaries. All frames are global. */
function layout(vo) {
  const scenes = {};
  let cursor = 0;
  // gapScale tightens (or loosens) every pause at once; the opening lead and the final hold are kept.
  const k = spec.gapScale ?? 1;
  const last = spec.scenes.length - 1;
  for (const [n, scene] of spec.scenes.entries()) {
    const from = cursor;
    cursor += Math.round((scene.lead ?? 20) * (n === 0 ? 1 : k));
    for (const line of scene.lines) {
      const clip = vo[line.id];
      clip.startFrame = Math.max(0, cursor + Math.round((line.pre ?? spec.defaultPre) * k) - clip.speechStart);
      cursor = clip.startFrame + clip.speechEnd;
    }
    cursor += Math.round((scene.tail ?? 20) * (n === last ? 1 : k));
    scenes[scene.id] = { from, duration: cursor - from };
  }
  return { scenes, totalFrames: cursor };
}

async function generateSfx() {
  // The launch film's sound effects are reused as they are; the story adds a few of its own.
  // Their lengths are stored in the launch film's frames, so they are converted to this film's rate.
  const inherit = (path) => {
    const m = JSON.parse(readFileSync(path, "utf8"));
    return Object.fromEntries(Object.entries(m.sfx ?? {}).map(([id, fx]) => [id, { ...fx, durationFrames: Math.ceil((fx.durationFrames * FPS) / (m.fps ?? 30)) }]));
  };
  const out = existsSync(LAUNCH_MANIFEST) ? inherit(LAUNCH_MANIFEST) : {};
  // Other cuts of the story also reuse the main story's own effects (coin, bell).
  if (!MAIN && !FILM && existsSync(STORY_MANIFEST)) Object.assign(out, inherit(STORY_MANIFEST));
  for (const fx of spec.sfx ?? []) {
    const file = `${AUDIO}/sfx/${fx.id}.mp3`;
    const raw = `${AUDIO}/sfx/raw/${fx.id}.mp3`;
    // "level" is applied here, not by the API, so changing it never costs a new clip.
    const { level, ...asked } = fx;
    const h = hash(asked);
    const prev = previous.sfx?.[fx.id];
    const have = (DRY || (!REDO.has(`sfx:${fx.id}`) && prev?.hash === h)) && existsSync(pub(file));
    if (!have) {
      if (DRY) continue;
      const buf = await api(`/v1/sound-generation?output_format=mp3_44100_128`, { text: fx.prompt, duration_seconds: fx.durationSeconds, prompt_influence: 0.6 });
      writeFileSync(outPath(file), buf);
      if (level !== undefined) writeFileSync(outPath(raw), buf);
      console.log(`  sfx ${fx.id.padEnd(9)} generated`);
    }
    const entry = have && prev ? { ...prev } : { file, hash: h, durationFrames: Math.ceil(fx.durationSeconds * FPS) };
    if (level !== undefined && (!have || prev?.level !== level)) {
      // A clip made before it was given a level is still as generated: keep that as the raw copy.
      if (!existsSync(pub(raw))) copyFileSync(pub(file), outPath(raw));
      levelTo(pub(raw), pub(file), level);
      entry.level = level;
      console.log(`  sfx ${fx.id.padEnd(9)} levelled to ${level} LUFS`);
    }
    out[fx.id] = entry;
  }
  return out;
}

/** Turns the spec's "until" markers into score sections with real frame ranges. */
function musicSections(vo, scenes) {
  const m = spec.music;
  let from = 0;
  return m.chunks.map((c) => {
    const [kind, id] = c.until.split(":");
    const to = kind === "scene" ? scenes[id].from + scenes[id].duration : vo[id].startFrame + vo[id].speechStart;
    const section = { name: c.name, from, to };
    from = to;
    return section;
  });
}

async function generateMusic(sections) {
  const m = spec.music;
  const file = `${AUDIO}/music/bed.mp3`;
  const chunks = m.chunks.map((c, i) => ({
    text: `[${c.name}]`,
    duration_ms: Math.round(((sections[i].to - sections[i].from) / FPS) * 1000),
    positive_styles: c.positive_styles,
    negative_styles: c.negative_styles,
  }));
  const h = hash({ m: m.modelId, f: m.outputFormat, chunks });
  const prev = previous.music;
  if (!MUSIC || DRY) {
    if (prev && existsSync(pub(prev.file))) {
      if (prev.hash !== h) console.warn("  music: timeline changed since the score was generated (run with --music to re-score)");
      return { ...prev, stale: prev.hash !== h };
    }
    return null;
  }
  const bad = chunks.find((c) => c.duration_ms < 3000 || c.duration_ms > 120000);
  if (bad) throw new Error(`music section ${bad.text} is ${bad.duration_ms}ms; must be 3000-120000ms`);
  const query = `?output_format=${m.outputFormat}`;
  try {
    const buf = await api(`/v1/music${query}`, { model_id: m.modelId, composition_plan: { chunks } });
    writeFileSync(outPath(file), buf);
    console.log("  music generated (composition plan)");
    return { file, hash: h, mode: "composition_plan", sections };
  } catch (err) {
    if (err.status !== 400 && err.status !== 422) throw err;
    console.warn(`  composition plan rejected (${err.message.slice(0, 200)}), retrying with prompt...`);
    const buf = await api(`/v1/music${query}`, {
      model_id: m.modelId,
      prompt: m.fallbackPrompt,
      music_length_ms: chunks.reduce((s, c) => s + c.duration_ms, 0),
      force_instrumental: true,
    });
    writeFileSync(outPath(file), buf);
    console.log("  music generated (prompt fallback)");
    return { file, hash: h, mode: "prompt", sections };
  }
}

/**
 * A score can come back with one section far quieter than the next. A chunk's "gain" in the spec
 * (1 = as composed) lifts or lowers that section, with a one-second ramp at each boundary. The score
 * as composed is kept beside it in music/raw/, so gains can change without composing again.
 */
function balanceMusic(music, sections) {
  const gains = spec.music.chunks.map((c) => c.gain ?? 1);
  if (!music || !HAS_FFMPEG || (music.gains === undefined && gains.every((x) => x === 1))) return music;
  const file = pub(music.file);
  if (!existsSync(file)) return music;
  const raw = outPath(music.file.replace(/([^/]+)$/, "raw/$1"));
  if (music.gains === undefined) copyFileSync(file, raw); // not balanced yet: what is on disk is the score as composed
  const key = JSON.stringify({ gains, at: sections.map((s) => s.to) });
  if (music.gains === key) return music;
  const r = 0.5;
  let expr = String(gains.at(-1));
  for (let i = gains.length - 2; i >= 0; i--) {
    const b = sections[i].to / FPS;
    const ramp = `${gains[i]}+(${gains[i + 1] - gains[i]})*(t-${(b - r).toFixed(3)})/${2 * r}`;
    expr = `if(lt(t,${(b - r).toFixed(3)}),${gains[i]},if(lt(t,${(b + r).toFixed(3)}),${ramp},${expr}))`;
  }
  const res = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", `volume='${expr}':eval=frame,alimiter=limit=0.89`, "-c:a", "libmp3lame", "-b:a", "192k", file]);
  if (res.status !== 0) {
    console.warn(`  music: could not balance the sections (${(res.stderr ?? "").toString().slice(0, 200)})`);
    copyFileSync(raw, file);
    return music;
  }
  console.log(`  music balanced (section gains ${gains.join(", ")})`);
  return { ...music, gains: key };
}

const before = await credits();
if (before) console.log(`ElevenLabs credits used: ${before.used} / ${before.limit}`);

const vo = await generateVo();
const { scenes, totalFrames } = layout(vo);
const sfx = await generateSfx();
const sections = musicSections(vo, scenes);
let music = null;
try {
  music = await generateMusic(sections);
} catch (err) {
  console.warn(`  music skipped: ${err.message.slice(0, 400)}`);
  music = previous.music ?? null;
}
music = balanceMusic(music, sections);

mkdirSync(dirname(MANIFEST_PATH), { recursive: true });
writeFileSync(MANIFEST_PATH, JSON.stringify({ fps: FPS, totalFrames, scenes, sections, vo, sfx, music }, null, 2) + "\n");

const after = await credits();
if (before && after) console.log(`Credits spent this run: ${after.used - before.used} (now ${after.used} / ${after.limit})`);

const t = (f) => `${Math.floor(f / FPS / 60)}:${String(Math.floor((f / FPS) % 60)).padStart(2, "0")}`;
console.log("\nTimeline");
for (const [id, s] of Object.entries(scenes)) console.log(`  ${id.padEnd(10)} ${t(s.from)} - ${t(s.from + s.duration)}  (${s.duration}f)`);
console.log(`  total      ${t(totalFrames)}  (${totalFrames}f)`);
console.log(`\nWrote ${MANIFEST_PATH}`);
