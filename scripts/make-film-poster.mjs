// Makes the poster for the film on the home page (components/FilmEmbed.tsx) in public/film/.
//
//   node scripts/make-film-poster.mjs
//
// Source: video/out/final/fog-of-war-thumbnail.jpg, the same picture the film uses as its YouTube
// thumbnail. The video project writes that file and it is not in git, so run this by hand when
// the thumbnail changes and commit what it writes. The Docker build never runs it. Like
// optimize-screenshots.mjs, it uses the `sharp` that Next installs.

import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "video", "out", "final", "fog-of-war-thumbnail.jpg");
const dir = path.join(root, "public", "film");

await mkdir(dir, { recursive: true });

// sharp drops metadata unless asked to keep it, so nothing from the source file travels along.
const outputs = [
  ["fog-of-war.avif", (s) => s.avif({ quality: 55, effort: 7 })],
  ["fog-of-war.webp", (s) => s.webp({ quality: 80, effort: 6 })],
  ["fog-of-war.jpg", (s) => s.jpeg({ quality: 82, mozjpeg: true })],
];

for (const [name, encode] of outputs) {
  const out = path.join(dir, name);
  await encode(sharp(src).resize({ width: 1280, height: 720, fit: "cover" })).toFile(out);
  console.log(name, `${Math.round((await stat(out)).size / 1024)} KB`);
}
