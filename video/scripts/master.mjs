#!/usr/bin/env node
// Two-pass loudness normalization of the rendered MP4s for social/web playback
// (-14 LUFS integrated, -1.5 dBTP), copying the video stream untouched.
//   npm run master   → out/final/redfox-launch-16x9.mp4, out/final/redfox-vertical-9x16.mp4
// Uses the ffmpeg that ships with Remotion (`npx remotion ffmpeg`), so nothing else to install.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REMOTION_CLI = join(ROOT, "node_modules/@remotion/cli/remotion-cli.js");
process.chdir(ROOT);

// Pass file names to master other renders, e.g. `node scripts/master.mjs z-story-16x9.mp4`.
const named = process.argv.slice(2).filter((a) => a.endsWith(".mp4"));
const FILES = named.length ? named : ["redfox-launch-16x9.mp4", "redfox-vertical-9x16.mp4"];
const TARGET = "I=-14:TP=-1.5:LRA=11";

function ffmpeg(args) {
  const res = spawnSync(process.execPath, [REMOTION_CLI, "ffmpeg", "-hide_banner", "-nostats", ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (res.status !== 0) throw new Error(res.stderr.slice(-2000));
  return res.stderr;
}

mkdirSync("out/final", { recursive: true });
for (const file of FILES) {
  const input = `out/${file}`;
  if (!existsSync(input)) {
    console.warn(`skip ${input} (render it first)`);
    continue;
  }
  const log = ffmpeg(["-i", input, "-vn", "-af", `loudnorm=${TARGET}:print_format=json`, "-f", "null", "-"]);
  const m = JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
  const measured = `measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`;
  const output = `out/final/${file}`;
  ffmpeg([
    "-y", "-i", input,
    "-map", "0:v", "-map", "0:a",
    "-c:v", "copy",
    "-af", `loudnorm=${TARGET}:${measured}:linear=true`,
    "-ar", "48000", "-c:a", "aac", "-b:a", "256k",
    "-movflags", "+faststart",
    output,
  ]);
  console.log(`${output}  (${m.input_i} LUFS → -14 LUFS)`);
}
