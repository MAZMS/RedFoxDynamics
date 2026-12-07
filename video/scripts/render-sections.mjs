#!/usr/bin/env node
// Renders the main origin-story film in sections and joins them, for machines that are short on memory
// or time. Sections are split at scene cuts, so the joins are invisible; the soundtrack is rendered
// once, whole, and laid under the joined picture.
//
//   node scripts/render-sections.mjs            next missing piece only (bundle, audio or one section)
//   node scripts/render-sections.mjs --all      everything that is missing, then assemble
//   node scripts/render-sections.mjs --clean    forget previous pieces (do this after any change)
//
// It is resumable: run it again and it carries on. Output: out/z-story-16x9.mp4, out/z-story-9x16.mp4
// (then `npm run story:master`).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const args = process.argv.slice(2);
const ALL = args.includes("--all");
const WORK = "out/story/sections";
const BUNDLE = `${WORK}/bundle`;
const CONCURRENCY = (args.find((a) => a.startsWith("--concurrency=")) ?? "--concurrency=6").slice(14);

if (args.includes("--clean")) {
  rmSync(WORK, { recursive: true, force: true });
  console.log("cleared", WORK);
  process.exit(0);
}
mkdirSync(WORK, { recursive: true });

const m = JSON.parse(readFileSync("src/story/manifest.json", "utf8"));
const cuts = [0, m.scenes.lockdown.from, m.scenes.army.from, m.totalFrames];
const CLI = join(ROOT, "node_modules/@remotion/cli/remotion-cli.js");
const have = (f) => existsSync(f) && statSync(f).size > 1000;
const remotion = (...a) => {
  const res = spawnSync(process.execPath, [CLI, ...a, "--log=error"], { stdio: "inherit" });
  if (res.status !== 0) process.exit(res.status ?? 1);
};
const ffmpeg = (...a) => {
  const res = spawnSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
  if (res.status !== 0) process.exit(res.status ?? 1);
};

const jobs = [];
if (!existsSync(`${BUNDLE}/index.html`)) jobs.push(["bundle", () => remotion("bundle", "src/index.ts", `--out-dir=${BUNDLE}`)]);
if (!have(`${WORK}/audio.wav`)) jobs.push(["soundtrack", () => remotion("render", BUNDLE, "ZStory", `${WORK}/audio.wav`, `--concurrency=${CONCURRENCY}`)]);
const targets = [["ZStory", "16x9"], ["ZStoryVertical", "9x16"]];
for (const [comp, tag] of targets) {
  for (let i = 0; i + 1 < cuts.length; i++) {
    const out = `${WORK}/${tag}-${i}.mp4`;
    if (!have(out)) jobs.push([`${tag} section ${i + 1}/${cuts.length - 1}`, () => remotion("render", BUNDLE, comp, out, `--frames=${cuts[i]}-${cuts[i + 1] - 1}`, "--muted", `--concurrency=${CONCURRENCY}`)]);
  }
}

for (const [name, run] of ALL ? jobs : jobs.slice(0, 1)) {
  const t = Date.now();
  console.log(`> ${name}`);
  run();
  console.log(`  done in ${((Date.now() - t) / 1000).toFixed(0)}s`);
}
const left = ALL ? 0 : Math.max(0, jobs.length - 1);
if (left) {
  console.log(`${left} piece(s) left: run again`);
  process.exit(0);
}

for (const [, tag] of targets) {
  const list = `${WORK}/${tag}.txt`;
  writeFileSync(list, cuts.slice(1).map((_, i) => `file '${tag}-${i}.mp4'`).join("\n") + "\n");
  const out = `out/z-story-${tag}.mp4`;
  ffmpeg("-f", "concat", "-safe", "0", "-i", list, "-i", `${WORK}/audio.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", out);
  console.log("assembled", out);
}
