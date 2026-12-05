#!/usr/bin/env node
// Generates narration, sound effects and the music bed with the ElevenLabs API,
// writes mp3s to public/audio/ and the timeline manifest to src/audio/manifest.json.
//
//   npm run audio                 generate anything missing or changed (cached by content hash)
//   npm run audio -- --redo=s03,sfx:tick,music   regenerate specific items
//   npm run audio:force           regenerate everything (spends credits)
//
// Zero dependencies: Node >= 20.12 (global fetch + process.loadEnvFile).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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
const REDO = new Set(
  (args.find((a) => a.startsWith("--redo=")) ?? "--redo=").slice(7).split(",").filter(Boolean),
);

const spec = JSON.parse(readFileSync(join(ROOT, "audio.spec.json"), "utf8"));
const FPS = spec.fps;
const previous = existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) : {};

const hash = (obj) => createHash("sha256").update(JSON.stringify(obj)).digest("hex").slice(0, 16);
const toFrame = (seconds) => Math.round(seconds * FPS);
const outPath = (rel) => {
  const abs = join(ROOT, "public", rel);
  mkdirSync(dirname(abs), { recursive: true });
  return abs;
};

function shouldSkip(key, prevEntry, h) {
  if (FORCE || REDO.has(key)) return false;
  return prevEntry?.hash === h && existsSync(join(ROOT, "public", prevEntry.file));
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
 * Collapses the character alignment into words with frame timings relative to the clip start.
 * A word ends on its last letter/digit, so trailing punctuation (which the model pads with the
 * following pause) does not inflate the timing.
 */
function wordsFromAlignment(al) {
  const words = [];
  let cur = null;
  al.characters.forEach((ch, i) => {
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
  return words.map((w) => ({ text: w.text, start: toFrame(w.start), end: toFrame(w.end) }));
}

async function generateVo() {
  const out = {};
  const { voice } = spec;
  for (const [i, line] of spec.vo.entries()) {
    const file = `audio/vo/${line.id}.mp3`;
    const alignFile = `audio/vo/${line.id}.alignment.json`;
    const settings = { ...voice.settings, ...(line.speed ? { speed: line.speed } : {}) };
    const h = hash({ text: line.text, voice: voice.voiceId, model: voice.modelId, s: settings, f: voice.outputFormat });
    const prev = previous.vo?.[line.id];
    let alignment;
    if (shouldSkip(line.id, prev, h) && existsSync(join(ROOT, "public", alignFile))) {
      alignment = JSON.parse(readFileSync(join(ROOT, "public", alignFile), "utf8"));
    } else {
      const res = await api(
        `/v1/text-to-speech/${voice.voiceId}/with-timestamps?output_format=${voice.outputFormat}`,
        {
          text: line.text,
          model_id: voice.modelId,
          voice_settings: settings,
          previous_text: spec.vo[i - 1]?.text,
          next_text: spec.vo[i + 1]?.text,
        },
        { json: true },
      );
      alignment = res.alignment;
      writeFileSync(outPath(file), Buffer.from(res.audio_base64, "base64"));
      writeFileSync(outPath(alignFile), JSON.stringify(alignment));
    }
    const words = wordsFromAlignment(alignment);
    out[line.id] = {
      file,
      hash: h,
      text: line.text,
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
      console.log(`  sfx ${fx.id.padEnd(8)} cached`);
      continue;
    }
    const buf = await api(`/v1/sound-generation?output_format=mp3_44100_128`, {
      text: fx.prompt,
      duration_seconds: fx.durationSeconds,
      prompt_influence: 0.6,
    });
    writeFileSync(outPath(file), buf);
    out[fx.id] = { file, hash: h, durationFrames: Math.ceil(fx.durationSeconds * FPS) };
    console.log(`  sfx ${fx.id.padEnd(8)} ok`);
  }
  return out;
}

async function generateMusic() {
  const m = spec.music;
  if (!m) return null;
  const file = "audio/music/bed.mp3";
  const h = hash(m);
  if (shouldSkip("music", previous.music, h)) {
    console.log("  music cached");
    return previous.music;
  }
  const query = `?output_format=${m.outputFormat}`;
  try {
    const buf = await api(`/v1/music${query}`, {
      model_id: m.modelId,
      composition_plan: { chunks: m.chunks },
    });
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

const manifest = { fps: FPS, voice: spec.voice.name, vo: {}, sfx: {}, music: null };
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
  console.error("\nVO clips overrun their scene window (tighten the line or raise voice.settings.speed):");
  for (const [id, v] of overruns) console.error(`  ${id}: ${v.speechEnd}f > ${v.maxFrames}f`);
  process.exit(1);
}
console.log(`\nWrote ${MANIFEST_PATH}`);
