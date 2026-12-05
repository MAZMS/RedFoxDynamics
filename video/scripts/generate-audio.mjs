#!/usr/bin/env node
// Generates narration (two voices), sound effects and the music bed with the ElevenLabs API,
// writes mp3s to public/audio/ and the timeline manifest to src/audio/manifest.json.
//
//   npm run audio                                generate anything missing or changed (cached by content hash)
//   npm run audio -- --redo=n03,sfx:tick,music   regenerate specific items
//   npm run audio:force                          regenerate everything (spends credits)
//
// Zero npm dependencies: Node >= 20.12 (global fetch + process.loadEnvFile). Uses a system ffmpeg
// (if present) for the mission-control radio filter.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.elevenlabs.io";
const MANIFEST_PATH = join(ROOT, "src/audio/manifest.json");

if (existsSync(join(ROOT, ".env"))) process.loadEnvFile(join(ROOT, ".env"));
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) {
  console.error("ELEVENLABS_API_KEY is not set. Copy .env.example to .env and add your key.");
  process.exit(1);
}

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const REDO = new Set((args.find((a) => a.startsWith("--redo=")) ?? "--redo=").slice(7).split(",").filter(Boolean));

const spec = JSON.parse(readFileSync(join(ROOT, "audio.spec.json"), "utf8"));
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
if (!HAS_FFMPEG) console.warn("No system ffmpeg found: the radio filter is skipped.");

function shouldSkip(key, prevEntry, h) {
  if (FORCE || REDO.has(key)) return false;
  return prevEntry?.hash === h && existsSync(pub(prevEntry.file));
}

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
  const res = await fetch(`${API}/v1/user/subscription`, { headers: { "xi-api-key": KEY } });
  if (!res.ok) return null;
  const j = await res.json();
  return { used: j.character_count, limit: j.character_limit };
}

/**
 * Collapses the character alignment into spoken words with frame timings relative to the clip start.
 * Audio tags like [whispers] are skipped, and a word ends on its last letter/digit so trailing
 * punctuation (which the model pads with the following pause) does not inflate the timing.
 */
function wordsFromAlignment(al) {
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
  return words
    .filter((w) => /[\p{L}\p{N}]/u.test(w.text))
    .map((w) => ({ text: w.text, start: toFrame(w.start), end: toFrame(w.end) }));
}

/** Band-limits and compresses a clip so it sounds like a tactical radio channel (raw → file). */
function radioize(raw, file) {
  const fallback = () => copyFileSync(raw, file);
  if (!HAS_FFMPEG) return fallback();
  const res = spawnSync("ffmpeg", [
    "-v", "error", "-y", "-i", raw,
    "-af", "highpass=f=320,lowpass=f=3400,acompressor=threshold=0.08:ratio=6:attack=4:release=60,volume=1.8,alimiter=limit=0.95",
    "-c:a", "libmp3lame", "-b:a", "128k", file,
  ]);
  if (res.status !== 0) {
    console.warn(`  radio filter failed for ${file}`);
    fallback();
  }
}

async function generateVo() {
  const out = {};
  for (const [i, line] of spec.vo.entries()) {
    const voice = spec.voices[line.voice];
    const file = `audio/vo/${line.id}.mp3`;
    const alignFile = `audio/vo/${line.id}.alignment.json`;
    const settings = { ...voice.settings, ...(line.speed ? { speed: line.speed } : {}) };
    const h = hash({ text: line.text, voice: voice.voiceId, model: voice.modelId, s: settings, f: voice.outputFormat, radio: !!voice.radio });
    const prev = previous.vo?.[line.id];
    let alignment;
    if (shouldSkip(line.id, prev, h) && existsSync(pub(alignFile))) {
      alignment = JSON.parse(readFileSync(pub(alignFile), "utf8"));
    } else {
      const sameVoice = (j) => spec.vo[j] && spec.vo[j].voice === line.voice ? spec.vo[j].text : undefined;
      const body = { text: line.text, model_id: voice.modelId, voice_settings: settings };
      const withContext = { ...body, previous_text: sameVoice(i - 1), next_text: sameVoice(i + 1) };
      const path = `/v1/text-to-speech/${voice.voiceId}/with-timestamps?output_format=${voice.outputFormat}`;
      let res;
      try {
        res = await api(path, withContext, { json: true });
      } catch (err) {
        if (err.status !== 400 && err.status !== 422) throw err;
        res = await api(path, body, { json: true }); // some models reject continuity hints
      }
      alignment = res.alignment;
      const audio = Buffer.from(res.audio_base64, "base64");
      if (voice.radio) {
        const raw = join(ROOT, "out", "tmp", `${line.id}.raw.mp3`);
        mkdirSync(dirname(raw), { recursive: true });
        writeFileSync(raw, audio);
        radioize(raw, outPath(file));
        rmSync(raw, { force: true });
      } else {
        writeFileSync(outPath(file), audio);
      }
      writeFileSync(outPath(alignFile), JSON.stringify(alignment));
    }
    const words = wordsFromAlignment(alignment);
    out[line.id] = {
      file,
      hash: h,
      voice: line.voice,
      caption: line.caption !== false,
      text: line.text.replace(/\[[^\]]*\]\s*/g, ""),
      startFrame: line.startFrame,
      maxFrames: line.maxFrames,
      speechStart: words[0]?.start ?? 0,
      speechEnd: words.at(-1)?.end ?? 0,
      words,
    };
    const fit = `${(out[line.id].speechEnd / FPS).toFixed(2)}s / ${(line.maxFrames / FPS).toFixed(2)}s`;
    console.log(`  vo  ${line.id.padEnd(5)} ${fit}`);
  }
  return out;
}

async function generateSfx() {
  const out = {};
  for (const fx of spec.sfx) {
    const key = `sfx:${fx.id}`;
    const file = `audio/sfx/${fx.id}.mp3`;
    const h = hash(fx);
    const prev = previous.sfx?.[fx.id];
    if (shouldSkip(key, prev, h)) {
      out[fx.id] = prev;
      continue;
    }
    const buf = await api(`/v1/sound-generation?output_format=mp3_44100_128`, {
      text: fx.prompt,
      duration_seconds: fx.durationSeconds,
      prompt_influence: 0.6,
    });
    writeFileSync(outPath(file), buf);
    out[fx.id] = { file, hash: h, durationFrames: Math.ceil(fx.durationSeconds * FPS) };
    console.log(`  sfx ${fx.id.padEnd(9)} ok`);
  }
  return out;
}

async function generateMusic() {
  const m = spec.music;
  if (!m) return null;
  const file = "audio/music/bed.mp3";
  const h = hash(m);
  if (shouldSkip("music", previous.music, h)) return previous.music;
  const query = `?output_format=${m.outputFormat}`;
  try {
    const buf = await api(`/v1/music${query}`, { model_id: m.modelId, composition_plan: { chunks: m.chunks } });
    writeFileSync(outPath(file), buf);
    console.log("  music ok (composition plan)");
    return { file, hash: h, mode: "composition_plan" };
  } catch (err) {
    if (err.status !== 400 && err.status !== 422) throw err;
    console.warn(`  composition plan rejected (${err.message.slice(0, 160)}), retrying with prompt...`);
    const totalMs = m.chunks.reduce((s, c) => s + c.duration_ms, 0);
    const buf = await api(`/v1/music${query}`, {
      model_id: m.modelId,
      prompt: m.fallbackPrompt,
      music_length_ms: totalMs,
      force_instrumental: true,
    });
    writeFileSync(outPath(file), buf);
    console.log("  music ok (prompt fallback)");
    return { file, hash: h, mode: "prompt" };
  }
}

const before = await credits();
console.log(`ElevenLabs credits used: ${before?.used ?? "?"} / ${before?.limit ?? "?"}`);

const manifest = { fps: FPS, voices: Object.fromEntries(Object.entries(spec.voices).map(([k, v]) => [k, v.name])), vo: {}, sfx: {}, music: null };
manifest.vo = await generateVo();
manifest.sfx = await generateSfx();
try {
  manifest.music = await generateMusic();
} catch (err) {
  console.warn(`  music skipped: ${err.message.slice(0, 300)}`);
  manifest.music = null;
}

mkdirSync(dirname(MANIFEST_PATH), { recursive: true });
writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");

const after = await credits();
if (before && after) console.log(`Credits spent this run: ${after.used - before.used} (now ${after.used} / ${after.limit})`);

const overruns = Object.entries(manifest.vo).filter(([, v]) => v.speechEnd > v.maxFrames);
if (overruns.length) {
  console.error("\nVO clips overrun their window (tighten the line or adjust startFrame/maxFrames):");
  for (const [id, v] of overruns) console.error(`  ${id}: ${v.speechEnd}f > ${v.maxFrames}f`);
  process.exit(1);
}
console.log(`\nWrote ${MANIFEST_PATH}`);
