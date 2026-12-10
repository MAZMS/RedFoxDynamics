#!/usr/bin/env node
// Renders "Fog of War": the film in both shapes and the four unit shorts, then masters them.
//
//   node scripts/fog-render.mjs                 everything that is missing
//   node scripts/fog-render.mjs --only=film     film (16:9), tall (9:16 film), recon, intel, dispatch, signals
//   node scripts/fog-render.mjs --clean         forget earlier renders first (do this after any change)
//
// One bundle is built and reused for every render, and renders run one at a time with two threads,
// because this machine runs short on memory. It is resumable: run it again and it carries on.
// Output: out/final/*.mp4, loudness-normalized (scripts/master.mjs), plus the subtitle files.

import { spawnSync } from "node:child_process";
import { existsSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const args = process.argv.slice(2);
const only = new Set((args.find((a) => a.startsWith("--only=")) ?? "--only=").slice(7).split(",").filter(Boolean));
const BUNDLE = "out/fog/bundle";

const TARGETS = [
  ["film", "FogOfWar", "fog-of-war-16x9.mp4"],
  ["tall", "FogOfWarVertical", "fog-of-war-9x16.mp4"],
  ["recon", "FogUnitRecon", "fog-unit-recon-9x16.mp4"],
  ["intel", "FogUnitIntel", "fog-unit-intel-9x16.mp4"],
  ["dispatch", "FogUnitDispatch", "fog-unit-dispatch-9x16.mp4"],
  ["signals", "FogUnitSignals", "fog-unit-signals-9x16.mp4"],
].filter(([key]) => only.size === 0 || only.has(key));

const have = (f) => existsSync(f) && statSync(f).size > 1000;
const run = (cmd, a) => {
  const res = spawnSync(cmd, a, { stdio: "inherit" });
  if (res.status !== 0) process.exit(res.status ?? 1);
};
const remotion = (...a) => run(process.execPath, [join(ROOT, "node_modules/@remotion/cli/remotion-cli.js"), ...a, "--log=error"]);

if (args.includes("--clean")) {
  rmSync(BUNDLE, { recursive: true, force: true });
  for (const [, , file] of TARGETS) for (const f of [`out/${file}`, `out/final/${file}`]) rmSync(f, { force: true });
  console.log("cleared earlier renders");
}

if (!existsSync(`${BUNDLE}/index.html`)) {
  console.log("> bundle");
  remotion("bundle", "src/index.ts", `--out-dir=${BUNDLE}`);
}
for (const [key, comp, file] of TARGETS) {
  if (have(`out/${file}`)) continue;
  const t = Date.now();
  console.log(`> ${key}`);
  remotion("render", BUNDLE, comp, `out/${file}`, "--concurrency=2", "--timeout=120000");
  // A render with no sound still succeeds, so check: a silent film must never reach out/final.
  const audio = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name", "-of", "csv=p=0", `out/${file}`], { encoding: "utf8" });
  if (audio.status === 0 && !audio.stdout.trim()) {
    rmSync(`out/${file}`, { force: true });
    console.error(`  ${file} was rendered without sound; removed it. Check the film's audio layer.`);
    process.exit(1);
  }
  console.log(`  rendered in ${((Date.now() - t) / 1000).toFixed(0)}s`);
}
const toMaster = TARGETS.map(([, , file]) => file).filter((file) => !have(`out/final/${file}`));
if (toMaster.length) run(process.execPath, ["scripts/master.mjs", ...toMaster]);
run(process.execPath, ["scripts/fog-srt.mjs"]);
