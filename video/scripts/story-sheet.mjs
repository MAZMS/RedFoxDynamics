#!/usr/bin/env node
// Review sheets for the founder-story film: renders the given global frames of both cuts and tiles
// them into one contact sheet per cut (out/story/sheets/<name>-16x9.jpg and -9x16.jpg).
//   node scripts/story-sheet.mjs <name> <frame> <frame> ...
//   node scripts/story-sheet.mjs <name> --only=ZStory 100 200
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith("--") && !/^\d+$/.test(a)) ?? "sheet";
const only = args.find((a) => a.startsWith("--only="))?.slice(7);
const frames = args.filter((a) => /^\d+$/.test(a)).map(Number);
const ids = only ? only.split(",") : ["ZStory", "ZStoryVertical"];

mkdirSync("out/story/sheets/tmp", { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts", webpackOverride: (c) => enableTailwind(c) });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id });
  const vertical = composition.height > composition.width;
  const files = [];
  for (const frame of frames) {
    const output = `out/story/sheets/tmp/${id}-${String(frame).padStart(5, "0")}.jpg`;
    await renderStill({ composition, serveUrl, output, frame: Math.min(frame, composition.durationInFrames - 1), imageFormat: "jpeg", jpegQuality: 85, scale: vertical ? 1 / 3 : 1 / 3 });
    files.push(output);
  }
  const cols = vertical ? Math.min(6, files.length) : Math.min(3, files.length);
  const rows = Math.ceil(files.length / cols);
  const list = `out/story/sheets/tmp/${id}.txt`;
  writeFileSync(list, files.map((f) => `file '${f.split("/").pop()}'\nduration 1`).join("\n") + "\n");
  const out = `out/story/sheets/${name}-${vertical ? "9x16" : "16x9"}.jpg`;
  const res = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", `tile=${cols}x${rows}:padding=6:color=0x333333`, "-frames:v", "1", "-q:v", "3", out], { encoding: "utf8" });
  if (res.status !== 0) console.error(res.stderr);
  else console.log(out, `(${files.length} frames, ${cols}x${rows})`);
}
rmSync("out/story/sheets/tmp", { recursive: true, force: true });
