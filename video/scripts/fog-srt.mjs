#!/usr/bin/env node
// Subtitle files for "Fog of War", from the narration's word timestamps.
//
//   node scripts/fog-srt.mjs            out/final/fog-of-war.srt and one .srt per unit short
//
// The films already carry burned-in captions; these are for YouTube's own caption track, which makes
// the videos searchable and lets viewers turn captions off or have them translated.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => JSON.parse(readFileSync(join(ROOT, rel), "utf8"));

const stamp = (seconds) => {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/** One cue per sentence (long sentences break at a comma), timed from the first to the last word. */
function cues(lines, fps, offset = 0) {
  const out = [];
  for (const line of lines) {
    let group = [];
    line.words.forEach((w, i) => {
      group.push(w);
      const last = i === line.words.length - 1;
      const stop = /[.?!:]$/.test(w.text) || (/,$/.test(w.text) && group.length >= 6);
      if (last || (stop && group.length >= 3)) {
        out.push({ from: (line.startFrame + group[0].start - offset) / fps, to: (line.startFrame + group.at(-1).end - offset) / fps, text: group.map((x) => x.text).join(" ") });
        group = [];
      }
    });
  }
  // Hold each cue until the next begins (up to a second), so short lines do not flash by.
  return out.map((c, i) => ({ ...c, to: Math.min(c.to + 1, out[i + 1]?.from ?? c.to + 1) }));
}

function write(file, list) {
  const body = list.map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}\n`).join("\n");
  const path = join(ROOT, "out/final", file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
  console.log(`  ${file}  (${list.length} cues)`);
}

const film = read("src/fog/film.manifest.json");
write("fog-of-war.srt", cues(Object.values(film.vo), film.fps));

const units = read("src/fog/units.manifest.json");
for (const [id, scene] of Object.entries(units.scenes)) {
  const lines = Object.values(units.vo).filter((l) => l.scene === id);
  write(`fog-unit-${id}.srt`, cues(lines, units.fps, scene.from));
}
