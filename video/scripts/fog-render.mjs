#!/usr/bin/env node
// Renders the films made of generated footage and masters them.
//
//   node scripts/fog-render.mjs                 "Fog of War": the film in both shapes and the four shorts
//   node scripts/fog-render.mjs --set=story     the anime cut of "The Wrong Map": film, vertical film, public-safe short
//   node scripts/fog-render.mjs --only=film     just some of a set's targets (see SETS below for the names)
//   node scripts/fog-render.mjs --clean         forget earlier renders of the set first (do this after any change)
//
// This machine runs short on memory, so: one bundle is built and reused for every render; renders run
// one at a time with two threads; the cache of decoded video is capped (left alone, the renderer lets
// it grow to half of the free memory, which is what once got a render stopped); and a long film is
// rendered in sections that are joined afterwards, so an interrupted run loses one section at most.
// It is resumable: run it again and it carries on from the next missing piece.
// Output: out/final/*.mp4, loudness-normalized (scripts/master.mjs), plus subtitle files for Fog of War.
//
//   --cache-mb=1024    the cap on decoded video kept in memory
//   --section=1200     frames per section; a film up to one and a half sections long is rendered whole

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const args = process.argv.slice(2);
const flag = (name, fallback) => (args.find((a) => a.startsWith(`--${name}=`)) ?? `--${name}=${fallback}`).slice(name.length + 3);
const only = new Set(flag("only", "").split(",").filter(Boolean));
const SET = flag("set", "fog");
const BUNDLE = "out/fog/bundle";
const PARTS = "out/fog/parts";
const SECTION = Number(flag("section", "1200"));
const CACHE = `--media-cache-size-in-bytes=${Number(flag("cache-mb", "1024")) * 1024 * 1024}`;

/** [name for --only, composition, file] */
const SETS = {
  fog: [
    ["film", "FogOfWar", "fog-of-war-16x9.mp4"],
    ["tall", "FogOfWarVertical", "fog-of-war-9x16.mp4"],
    ["recon", "FogUnitRecon", "fog-unit-recon-9x16.mp4"],
    ["intel", "FogUnitIntel", "fog-unit-intel-9x16.mp4"],
    ["dispatch", "FogUnitDispatch", "fog-unit-dispatch-9x16.mp4"],
    ["signals", "FogUnitSignals", "fog-unit-signals-9x16.mp4"],
  ],
  // The 4:53 film names Z's full name, birthday, family and cities: it is private. Only the
  // public-safe short (z-public-anime-*) is made for posting.
  story: [
    ["film", "ZStoryAnime", "z-story-anime-16x9.mp4"],
    ["tall", "ZStoryAnimeVertical", "z-story-anime-9x16.mp4"],
    ["short", "ZShortSafeAnime", "z-public-anime-9x16.mp4"],
    ["shortwide", "ZShortSafeAnimeWide", "z-public-anime-16x9.mp4"],
  ],
};
if (!SETS[SET]) {
  console.error(`Unknown set "${SET}". Sets: ${Object.keys(SETS).join(", ")}`);
  process.exit(1);
}
const TARGETS = SETS[SET].filter(([key]) => only.size === 0 || only.has(key));

const have = (f) => existsSync(f) && statSync(f).size > 1000;
const run = (cmd, a) => {
  const res = spawnSync(cmd, a, { stdio: "inherit" });
  if (res.status !== 0) process.exit(res.status ?? 1);
};
const CLI = join(ROOT, "node_modules/@remotion/cli/remotion-cli.js");
const remotion = (...a) => run(process.execPath, [CLI, ...a, "--log=error"]);
const base = (file) => file.replace(/\.mp4$/, "");

/** Renders to a temporary name first, so a file that exists is always a finished one. */
function render(comp, out, ...more) {
  const tmp = out.replace(/([^/]+)$/, "tmp-$1");
  rmSync(tmp, { force: true });
  remotion("render", BUNDLE, comp, tmp, "--concurrency=2", "--timeout=120000", CACHE, ...more);
  renameSync(tmp, out);
}

if (args.includes("--clean")) {
  rmSync(BUNDLE, { recursive: true, force: true });
  for (const [, , file] of TARGETS) {
    for (const f of [`out/${file}`, `out/final/${file}`]) rmSync(f, { force: true });
    if (existsSync(PARTS)) for (const f of readdirSync(PARTS)) if (f.includes(base(file))) rmSync(join(PARTS, f), { force: true });
  }
  console.log("cleared earlier renders");
}

if (!existsSync(`${BUNDLE}/index.html`)) {
  console.log("> bundle");
  remotion("bundle", "src/index.ts", `--out-dir=${BUNDLE}`);
}

/** How many frames each composition has, read from the bundle. */
function lengths() {
  const res = spawnSync(process.execPath, [CLI, "compositions", BUNDLE, CACHE], { encoding: "utf8" });
  const found = {};
  for (const line of (res.stdout ?? "").split("\n")) {
    const m = line.match(/^(\S+)\s+\d+\s+\d+x\d+\s+(\d+)\s/);
    if (m) found[m[1]] = Number(m[2]);
  }
  return found;
}
const todo = TARGETS.filter(([, , file]) => !have(`out/${file}`));
const frames = todo.length ? lengths() : {};

for (const [key, comp, file] of todo) {
  const t = Date.now();
  const total = frames[comp];
  if (!total) {
    console.error(`Could not read the length of "${comp}" from the bundle. Run with --clean to rebuild it.`);
    process.exit(1);
  }
  if (total <= SECTION * 1.5) {
    console.log(`> ${key}`);
    render(comp, `out/${file}`);
  } else {
    // The soundtrack once, whole; the picture in sections without sound; then the two joined.
    mkdirSync(PARTS, { recursive: true });
    const name = base(file);
    const wav = `${PARTS}/${name}.wav`;
    if (!have(wav)) {
      console.log(`> ${key}: soundtrack`);
      render(comp, wav);
    }
    const starts = [];
    for (let from = 0; from < total; from += SECTION) starts.push(from);
    // A short tail joins the section before it.
    if (starts.length > 1 && total - starts[starts.length - 1] < SECTION / 2) starts.pop();
    const pieces = starts.map((from, i) => ({ from, to: (starts[i + 1] ?? total) - 1, out: `${PARTS}/${name}-${String(i).padStart(2, "0")}.mp4` }));
    for (const [i, p] of pieces.entries()) {
      if (have(p.out)) continue;
      const s = Date.now();
      console.log(`> ${key}: section ${i + 1} of ${pieces.length}`);
      render(comp, p.out, `--frames=${p.from}-${p.to}`, "--muted");
      console.log(`  ${((Date.now() - s) / 1000).toFixed(0)}s`);
    }
    const list = `${PARTS}/${name}.txt`;
    writeFileSync(list, pieces.map((p) => `file '${p.out.slice(PARTS.length + 1)}'`).join("\n") + "\n");
    run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", `out/${file}`]);
  }
  // A render with no sound still succeeds, so check: a silent film must never reach out/final.
  const audio = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name", "-of", "csv=p=0", `out/${file}`], { encoding: "utf8" });
  if (audio.status === 0 && !audio.stdout.trim()) {
    rmSync(`out/${file}`, { force: true });
    console.error(`  ${file} was rendered without sound; removed it. Check the film's audio layer.`);
    process.exit(1);
  }
  console.log(`  ${file} rendered in ${((Date.now() - t) / 1000).toFixed(0)}s`);
}
const toMaster = TARGETS.map(([, , file]) => file).filter((file) => !have(`out/final/${file}`));
if (toMaster.length) run(process.execPath, ["scripts/master.mjs", ...toMaster]);
if (SET === "fog") run(process.execPath, ["scripts/fog-srt.mjs"]);
