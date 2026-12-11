#!/usr/bin/env node
// Generated pictures for the films made of footage ("Fog of War", and the anime cut of "The Wrong
// Map"). Still frames are made with a Gemini image model and animated with Veo, both on Vertex AI in
// the project named in the film's shots.spec.json, signed in through gcloud.
//
//   node scripts/fog-gen.mjs frames                      reference images, then one keyframe per shot
//   node scripts/fog-gen.mjs frames --ratio=9x16         vertical keyframes (recomposed from the 16:9 ones)
//   node scripts/fog-gen.mjs shots --tier=draft          animate every keyframe (draft = cheap model)
//   node scripts/fog-gen.mjs shots --tier=final --takes=2
//   node scripts/fog-gen.mjs ledger                      what has been spent
//
//   --film=founder-story  which film: the folder holding shots.spec.json (default fog-of-war).
//                         Each film keeps its own state.json and ledger.json there, and its own cap.
//   --only=tent,flare     just these ids          --redo=tent     replace a shot's takes
//   --more                add takes to shots that already have some (a changed prompt does this too)
//   --dry                 print the plan and cost, call nothing
//   --cap=120             refuse to start work that would take the film's spend past this many dollars
//                         (default: "cap" in the spec, else 120)
//
// Everything is cached by a hash of its inputs, so re-running only does what changed. A video request
// that was started is remembered until its clips are collected, so an interrupted run is never paid
// for twice: run the same command again. Every paid call is written to the film's ledger.json.
// Zero npm dependencies: Node >= 20.12, gcloud and ffmpeg on PATH.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const [mode, ...args] = process.argv.slice(2);
const flag = (name, fallback) => (args.find((a) => a.startsWith(`--${name}=`)) ?? `--${name}=${fallback}`).slice(name.length + 3);
const list = (name) => new Set(flag(name, "").split(",").filter(Boolean));
const FILM = flag("film", "fog-of-war");
const SPEC_PATH = join(ROOT, FILM, "shots.spec.json");
const STATE_PATH = join(ROOT, FILM, "state.json");
const LEDGER_PATH = join(ROOT, FILM, "ledger.json");
const DRY = args.includes("--dry");
const MORE = args.includes("--more");
const ONLY = list("only");
const REDO = list("redo");
const RATIO = flag("ratio", "16x9");
const TIER = flag("tier", "draft");
const TAKES = Number(flag("takes", "1"));
const ASPECT = RATIO === "9x16" ? "9:16" : "16:9";
const SIZE = RATIO === "9x16" ? [1080, 1920] : [1920, 1080];

const spec = JSON.parse(readFileSync(SPEC_PATH, "utf8"));
/** Where this film's stills and clips live under public/ (not in git), and in the storage bucket. */
const MEDIA = spec.media ?? "fog";
const FRAMES = join(ROOT, "public", MEDIA, "frames");
const CAP = Number(flag("cap", String(spec.cap ?? 120)));
const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : fallback);
const state = readJson(STATE_PATH, { frames: {}, shots: {} });
const ledger = readJson(LEDGER_PATH, { entries: [] });
const save = (p, obj) => {
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(obj, null, 2) + "\n");
};
// Two runs can work on one film at the same time (keyframes in one, clips in another). So a record is
// never written from this run's memory alone: the file is read again and only that one record changes.
const fresh = () => Object.assign(state, { frames: {}, shots: {}, pending: {}, ...readJson(STATE_PATH, {}) });
function put(section, key, value) {
  fresh();
  state[section][key] = value;
  save(STATE_PATH, state);
}
function drop(section, key) {
  fresh();
  delete state[section][key];
  save(STATE_PATH, state);
}
const hash = (obj) => createHash("sha256").update(JSON.stringify(obj)).digest("hex").slice(0, 16);
const fileHash = (p) => createHash("sha256").update(readFileSync(p)).digest("hex").slice(0, 16);
const wanted = (id) => ONLY.size === 0 || ONLY.has(id);

// ── Money ────────────────────────────────────────────────────────────────────────────────────────
// Dollars, from Google's Vertex AI price page (read 2026-12-11). Veo is billed per second of video
// generated, without audio here; images per image at 1K/2K. Check Billing > Reports after a run.
const RATES = {
  image: { "gemini-3-pro-image": 0.14, "gemini-3.1-flash-image": 0.07 },
  video: {
    "veo-3.1-generate-001": { "720p": 0.2, "1080p": 0.2 },
    "veo-3.1-fast-generate-001": { "720p": 0.08, "1080p": 0.1 },
    "veo-3.1-lite-generate-001": { "720p": 0.03, "1080p": 0.05 },
  },
};
const spent = () => ledger.entries.reduce((s, e) => s + e.usd, 0);
const usd = (n) => `$${n.toFixed(2)}`;
const freshLedger = () => Object.assign(ledger, { entries: [], ...readJson(LEDGER_PATH, {}) });
function charge(entry) {
  freshLedger();
  ledger.entries.push({ at: new Date().toISOString(), ...entry, usd: Math.round(entry.usd * 1000) / 1000 });
  ledger.totalUsd = Math.round(spent() * 100) / 100;
  save(LEDGER_PATH, ledger);
}
function guard(cost, what) {
  freshLedger();
  if (spent() + cost > CAP) {
    console.error(`\nStopped: ${what} would cost about ${usd(cost)} and take the total to ${usd(spent() + cost)}, past the ${usd(CAP)} cap.`);
    process.exit(2);
  }
}

// ── Google ───────────────────────────────────────────────────────────────────────────────────────
const sh = (cmd) => spawnSync(cmd, { shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
let token = { value: "", at: 0 };
function accessToken() {
  if (Date.now() - token.at < 20 * 60 * 1000) return token.value;
  const res = sh("gcloud auth print-access-token");
  if (res.status !== 0 || !res.stdout.trim()) {
    console.error("gcloud could not issue a token. Run: gcloud auth login");
    process.exit(1);
  }
  token = { value: res.stdout.trim(), at: Date.now() };
  return token.value;
}
/**
 * A POST to Vertex AI. `safeToRepeat` is for calls that only read (checking on a request): those are
 * tried again when the connection drops. A call that starts paid work is never repeated on a dropped
 * connection, because the first attempt may have gone through.
 */
async function google(url, body, { safeToRepeat = false } = {}) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken()}`, "Content-Type": "application/json", "x-goog-user-project": spec.project },
        body: JSON.stringify(body),
      });
    } catch (err) {
      if (!safeToRepeat || attempt >= 6) throw err;
      await new Promise((r) => setTimeout(r, 5000 * attempt));
      continue;
    }
    if (res.ok) return res.json();
    const text = await res.text();
    // A rate-limited or failed request was not carried out and costs nothing, so it is safe to
    // repeat. The image models allow about one picture a minute: wait it out rather than give up.
    if ((res.status === 429 || res.status >= 500) && attempt < 12) {
      if (attempt % 3 === 0) console.warn(`  ${res.status}, still waiting for a free slot (try ${attempt})...`);
      await new Promise((r) => setTimeout(r, Math.min(60000, 10000 * attempt)));
      continue;
    }
    const err = new Error(`${res.status}: ${text.slice(0, 600)}`);
    err.status = res.status;
    throw err;
  }
}
const ffmpeg = (...a) => {
  const res = spawnSync("ffmpeg", ["-v", "error", "-y", ...a], { encoding: "utf8" });
  if (res.status !== 0) throw new Error(`ffmpeg failed: ${res.stderr}`);
};

// ── Frames ───────────────────────────────────────────────────────────────────────────────────────
const palette = (item) => spec.palettes[item.palette].replace("{accent}", item.accent ?? "");
const cast = (item) => (item.uses ?? []).map((c) => spec.characters[c]).join(" ");
const framePath = (id, ratio = "16x9") => join(FRAMES, `${id}-${ratio}.png`);
/** A small JPEG copy of a frame, for sending back to the model as a reference. */
function refCopy(id, ratio = "16x9") {
  const src = framePath(id, ratio);
  const out = join(FRAMES, ".ref", `${id}-${ratio}.jpg`);
  mkdirSync(dirname(out), { recursive: true });
  ffmpeg("-i", src, "-vf", "scale='min(1344,iw)':-2", "-q:v", "3", out);
  return { inlineData: { mimeType: "image/jpeg", data: readFileSync(out).toString("base64") } };
}

/**
 * The image model sometimes paints a thin black letterbox bar along the top or bottom. If a bar spans
 * the full width and is under 6% of the height, cut it off and scale the picture back to its size.
 */
function trimBars(file) {
  const probe = spawnSync("ffmpeg", ["-hide_banner", "-loop", "1", "-t", "1", "-i", file, "-vf", "cropdetect=limit=20:round=2:reset=0", "-f", "null", "-"], { encoding: "utf8" });
  const size = /, (\d{3,5})x(\d{3,5})[, ]/.exec(probe.stderr ?? "");
  const crop = [...(probe.stderr ?? "").matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)].pop();
  if (!size || !crop) return false;
  const [W, H] = [Number(size[1]), Number(size[2])];
  const [w, h, , y] = crop.slice(1).map(Number);
  if (w !== W || h >= H || H - h > H * 0.06) return false;
  const cw = Math.floor((h * W) / H / 2) * 2;
  const tmp = `${file}.trim.png`;
  ffmpeg("-i", file, "-vf", `crop=${cw}:${h}:${Math.floor((W - cw) / 2)}:${y},scale=${W}:${H}:flags=lanczos`, "-frames:v", "1", "-update", "1", tmp);
  rmSync(file, { force: true });
  renameSync(tmp, file);
  return true;
}

async function makeImage({ key, file, text, refs, aspect, model = spec.image.model }) {
  // A shot can name its own image model ("imageModel"): a second model has its own rate limit, so
  // simple shots can be drawn alongside the rest.
  const { location, size } = spec.image;
  const refHashes = refs.map((r) => fileHash(framePath(r.id, r.ratio)));
  const h = hash({ text, refHashes, model, size, aspect });
  fresh();
  const prev = state.frames[key];
  if (!REDO.has(key.split("@")[0]) && prev?.hash === h && existsSync(file)) return console.log(`  frame ${key.padEnd(22)} cached`);
  const cost = RATES.image[model] ?? 0.14;
  if (DRY) return console.log(`  frame ${key.padEnd(22)} would generate (${usd(cost)})`);
  guard(cost, `frame ${key}`);
  const host = location === "global" ? "aiplatform.googleapis.com" : `${location}-aiplatform.googleapis.com`;
  const url = `https://${host}/v1/projects/${spec.project}/locations/${location}/publishers/google/models/${model}:generateContent`;
  const parts = [...refs.map((r) => refCopy(r.id, r.ratio)), { text }];
  const res = await google(url, {
    contents: [{ role: "user", parts }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: aspect, imageSize: size } },
  });
  const img = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData && !p.thought);
  if (!img) {
    console.warn(`  frame ${key}: no image returned (${JSON.stringify(res.candidates?.[0]?.finishReason ?? res.promptFeedback ?? "unknown")})`);
    return;
  }
  charge({ kind: "image", id: key, model, units: 1, usd: cost });
  mkdirSync(dirname(file), { recursive: true });
  const raw = `${file}.raw`;
  writeFileSync(raw, Buffer.from(img.inlineData.data, "base64"));
  ffmpeg("-i", raw, "-frames:v", "1", "-update", "1", file); // always a PNG on disk, whatever came back
  rmSync(raw, { force: true });
  if (trimBars(file)) console.log(`  frame ${key.padEnd(22)} trimmed a letterbox bar`);
  put("frames", key, { hash: h, file: file.slice(ROOT.length + 1).replaceAll("\\", "/") });
  console.log(`  frame ${key.padEnd(22)} generated`);
}

async function frames() {
  if (RATIO === "16x9") {
    console.log("Reference images");
    for (const ref of spec.refs.filter((r) => wanted(r.id))) {
      const text = [spec.style, palette(ref), cast(ref), ref.prompt].filter(Boolean).join("\n\n");
      // A reference is drawn in the style of the film's first one ("world") unless it names its own.
      const from = ref.refs ?? (ref.id === "world" ? [] : ["world"]);
      await makeImage({ key: `${ref.id}@16x9`, file: framePath(ref.id), text, refs: from.map((id) => ({ id, ratio: "16x9" })).filter((r) => existsSync(framePath(r.id))), aspect: "16:9" });
    }
    console.log("Keyframes 16:9");
    for (const shot of spec.shots.filter((s) => wanted(s.id))) {
      const refs = shot.refs.map((id) => ({ id, ratio: "16x9" })).filter((r) => existsSync(framePath(r.id)));
      const lead = refs.length ? `The attached images are references. Match their art style, brushwork and colour exactly, and draw any character from them with the identical design. Compose a new image:` : "";
      const text = [spec.style, palette(shot), cast(shot), lead, shot.frame].filter(Boolean).join("\n\n");
      try {
        await makeImage({ key: `${shot.id}@16x9`, file: framePath(shot.id), text, refs, aspect: "16:9", model: shot.imageModel });
      } catch (err) {
        console.warn(`  frame ${shot.id}@16x9: ${err.message.slice(0, 200)}`);
      }
    }
  } else {
    console.log("Keyframes 9:16");
    for (const shot of spec.shots.filter((s) => s.vertical && wanted(s.id))) {
      if (!existsSync(framePath(shot.id))) {
        console.warn(`  frame ${shot.id}@9x16: make the 16:9 keyframe first`);
        continue;
      }
      const text = [
        "Recompose the attached image as a vertical 9:16 frame of the same moment. Keep every character, object, colour, the lighting and the hand-painted anime style identical. Keep the main subject large and centred; extend the scene above and below rather than squeezing it. No text.",
        palette(shot),
        shot.frame,
      ].join("\n\n");
      try {
        await makeImage({ key: `${shot.id}@9x16`, file: framePath(shot.id, "9x16"), text, refs: [{ id: shot.id, ratio: "16x9" }], aspect: "9:16", model: shot.imageModel ?? spec.image.tallModel });
      } catch (err) {
        console.warn(`  frame ${shot.id}@9x16: ${err.message.slice(0, 200)}`);
      }
    }
  }
}

// ── Shots ────────────────────────────────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function animate(shot) {
  const tier = spec.video.tiers[TIER];
  // A shot marked "hero" is made on the film's better model, and a shot may set its own length
  // (Veo makes 4, 6 or 8 seconds), so a short cut does not pay for footage it will not use.
  // (A film can keep its vertical takes on the everyday model with "heroTall": false.)
  const hero = shot.hero && spec.video.hero && (RATIO === "16x9" || spec.video.heroTall !== false);
  const { model, resolution } = hero ? spec.video.hero : tier;
  const seconds = shot.seconds ?? spec.video.durationSeconds;
  const key = `${shot.id}@${RATIO}@${TIER}`;
  const still = framePath(shot.id, RATIO);
  if (!existsSync(still)) return console.warn(`  shot ${key}: no keyframe (run frames${RATIO === "9x16" ? " --ratio=9x16" : ""} first)`);
  // A vertical take is framed differently, so a shot may describe its motion separately for it.
  const motion = RATIO === "9x16" && shot.motionTall ? shot.motionTall : shot.motion;
  const prompt = `${motion}\n\n${spec.video.suffix}`;
  const h = hash({ prompt, still: fileHash(still), model, res: resolution, d: seconds, takes: TAKES, neg: spec.video.negative });
  fresh();
  const prev = state.shots[key];
  // A request that was started but never collected (the run was interrupted) is picked up again
  // rather than paid for twice.
  const waiting = state.pending[key]?.hash === h ? state.pending[key] : null;
  if (!waiting && !REDO.has(shot.id) && !MORE && prev?.hash === h && prev.files?.every((f) => existsSync(join(ROOT, f)))) return console.log(`  shot ${key.padEnd(30)} cached`);
  const perTake = seconds * (RATES.video[model]?.[resolution] ?? 0.2);
  const cost = perTake * TAKES;
  if (DRY) {
    tally.seconds += waiting ? 0 : seconds * TAKES;
    tally.usd += waiting ? 0 : cost;
    return console.log(`  shot ${key.padEnd(30)} ${waiting ? "would collect a request already started" : `would generate ${seconds * TAKES}s on ${model.replace(/-generate-\d+$/, "")} (${usd(cost)})`}`);
  }

  const loc = spec.video.location;
  const base = `https://${loc}-aiplatform.googleapis.com/v1/projects/${spec.project}/locations/${loc}/publishers/google/models/${model}`;
  let opName = waiting?.op;
  let storageUri = waiting?.source;
  if (!waiting) {
    guard(cost, `shot ${key}`);
    // Veo wants the first frame at the output shape.
    const input = join(FRAMES, ".veo", `${shot.id}-${RATIO}.jpg`);
    mkdirSync(dirname(input), { recursive: true });
    ffmpeg("-i", still, "-vf", `scale=${SIZE[0]}:${SIZE[1]}:force_original_aspect_ratio=increase,crop=${SIZE[0]}:${SIZE[1]}`, "-q:v", "2", input);
    storageUri = `gs://${spec.bucket}/${MEDIA}/${TIER}/${shot.id}-${RATIO}/${Date.now().toString(36)}/`;
    const op = await google(`${base}:predictLongRunning`, {
      instances: [{ prompt, image: { bytesBase64Encoded: readFileSync(input).toString("base64"), mimeType: "image/jpeg" } }],
      parameters: {
        aspectRatio: ASPECT,
        durationSeconds: seconds,
        sampleCount: TAKES,
        resolution,
        generateAudio: false,
        negativePrompt: spec.video.negative,
        personGeneration: spec.video.personGeneration ?? "allow_adult",
        resizeMode: "crop",
        storageUri,
      },
    });
    opName = op.name;
    put("pending", key, { op: opName, hash: h, source: storageUri });
  }
  console.log(`  shot ${key.padEnd(30)} ${waiting ? "collecting a request already started" : "started"}`);
  let done;
  for (let i = 0; i < 90; i++) {
    await sleep(10000);
    done = await google(`${base}:fetchPredictOperation`, { operationName: opName }, { safeToRepeat: true });
    if (done.done) break;
  }
  if (!done?.done) return console.warn(`  shot ${key}: still running after 15 minutes; run the same command again to collect it`);
  drop("pending", key);
  if (done.error) return console.warn(`  shot ${key}: ${JSON.stringify(done.error).slice(0, 400)}`);
  const videos = done.response?.videos ?? [];
  if (done.response?.raiMediaFilteredCount) console.warn(`  shot ${key}: ${done.response.raiMediaFilteredCount} take(s) filtered: ${JSON.stringify(done.response.raiMediaFilteredReasons ?? "")}`);
  if (!videos.length) return console.warn(`  shot ${key}: no video returned`);
  charge({ kind: "video", id: key, model, units: seconds * videos.length, usd: perTake * videos.length });

  const first = (prev?.files?.length ?? 0) + 1;
  const files = [...(REDO.has(shot.id) ? [] : (prev?.files ?? []))];
  for (const [i, v] of videos.entries()) {
    const rel = `public/${MEDIA}/shots/${TIER}/${shot.id}-${RATIO}-t${(REDO.has(shot.id) ? 1 : first) + i}.mp4`;
    mkdirSync(dirname(join(ROOT, rel)), { recursive: true });
    const cp = sh(`gcloud storage cp "${v.gcsUri}" "${join(ROOT, rel)}" --project=${spec.project} --quiet`);
    if (cp.status !== 0) {
      console.warn(`  shot ${key}: could not download ${v.gcsUri}: ${cp.stderr.slice(0, 300)}`);
      continue;
    }
    files.push(rel);
  }
  put("shots", key, { hash: h, files, source: storageUri });
  console.log(`  shot ${key.padEnd(30)} done (${videos.length} take${videos.length > 1 ? "s" : ""})`);
}

/** What a --dry run would cost in all. */
const tally = { seconds: 0, usd: 0 };

async function shots() {
  if (!spec.video.tiers[TIER]) throw new Error(`Unknown tier "${TIER}" (this film has: ${Object.keys(spec.video.tiers).join(", ")})`);
  const todo = spec.shots.filter((s) => wanted(s.id) && (RATIO === "16x9" || s.vertical));
  console.log(`Shots ${ASPECT}, ${TIER} (${spec.video.tiers[TIER].model}, ${spec.video.tiers[TIER].resolution}), ${TAKES} take(s) each`);
  // A few at a time: each request holds a slot for a minute or two.
  const queue = [...todo];
  await Promise.all(
    Array.from({ length: DRY ? 1 : 3 }, async () => {
      for (let shot = queue.shift(); shot; shot = queue.shift()) {
        try {
          await animate(shot);
        } catch (err) {
          console.warn(`  shot ${shot.id}: ${err.message.slice(0, 400)}`);
        }
      }
    }),
  );
  if (DRY) console.log(`  this pass would generate ${tally.seconds}s of video for about ${usd(tally.usd)}`);
}

function report() {
  const by = {};
  for (const e of ledger.entries) by[`${e.kind} ${e.model}`] = (by[`${e.kind} ${e.model}`] ?? 0) + e.usd;
  for (const [k, v] of Object.entries(by)) console.log(`  ${k.padEnd(40)} ${usd(v)}`);
  console.log(`  ${"total".padEnd(40)} ${usd(spent())} of ${usd(CAP)}`);
}

if (mode === "frames") await frames();
else if (mode === "shots") await shots();
else if (mode !== "ledger") {
  console.error("Usage: node scripts/fog-gen.mjs frames|shots|ledger [options]  (see the top of this file)");
  process.exit(1);
}
console.log("\nSpend so far");
report();
