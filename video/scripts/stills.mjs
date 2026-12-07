#!/usr/bin/env node
// Renders review stills for both compositions from a single bundle.
//   npm run stills                       default key frames
//   npm run stills -- 140 236 1650       specific frames
//   npm run stills -- --only=RedfoxVertical 900
//   npm run stills -- --only=ZStory,ZStoryVertical --scale=0.5 300 900
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";
import { mkdirSync } from "node:fs";

const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith("--only="))?.slice(7);
const scale = Number(args.find((a) => a.startsWith("--scale="))?.slice(8) ?? 1);
const custom = args.filter((a) => /^\d+$/.test(a)).map(Number);
const frames = custom.length
  ? custom
  : [20, 100, 150, 207, 250, 276, 360, 446, 590, 630, 830, 870, 940, 1100, 1250, 1304, 1430, 1500, 1640, 1700, 1745, 1800, 1880, 1940, 2110, 2240];
const ids = only ? only.split(",") : ["RedfoxLaunch", "RedfoxVertical"];

mkdirSync("out/stills", { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts", webpackOverride: (c) => enableTailwind(c) });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id });
  for (const frame of frames) {
    const output = `out/stills/${id}-${String(frame).padStart(4, "0")}.jpg`;
    await renderStill({ composition, serveUrl, output, frame, imageFormat: "jpeg", jpegQuality: 88, scale });
    console.log(output);
  }
}
