#!/usr/bin/env node
// Turns the AI-generated background clips (public/story/plates/<name>.mp4) into the image sequences the
// film plays them from (public/story/plates/<name>/0001.jpg ...), and records how many frames each has
// in src/story/plates.json. The frames are large and reproducible, so they are gitignored; run this
// once after cloning, and again whenever a clip changes.
//   node scripts/extract-plates.mjs
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "public/story/plates");
const counts = {};
for (const file of existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".mp4")).sort() : []) {
  const name = file.slice(0, -4);
  const out = join(DIR, name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const res = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", join(DIR, file), "-vf", "fps=30,scale=1600:-2", "-q:v", "4", join(out, "%04d.jpg")], { encoding: "utf8" });
  if (res.status !== 0) {
    console.error(`${name}: ${res.stderr}`);
    continue;
  }
  counts[name] = readdirSync(out).length;
  console.log(`${name.padEnd(10)} ${counts[name]} frames`);
}
writeFileSync(join(ROOT, "src/story/plates.json"), JSON.stringify(counts, null, 2) + "\n");
