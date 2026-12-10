// Makes the web versions of the real app screenshots in public/screenshots/.
//
//   node scripts/optimize-screenshots.mjs
//
// Run it by hand after replacing dashboard.png or account.png, and commit what it writes. The
// Docker build never runs it. `sharp` is not a dependency of this project; it is found in
// node_modules because Next installs it.
//
// It only resizes, crops and re-encodes. Nothing is drawn onto the screenshots.
//   - Full images at three widths (AVIF), plus one WebP for browsers without AVIF.
//   - Close-up crops for the pinned product story on the home page. Crop boxes are in pixels of
//     the 2880x1800 originals; if the app layout changes, re-capture and adjust them here.

import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "screenshots");

// Full chroma (4:4:4) keeps thin orange-on-black text and bars sharp.
const avif = { quality: 58, effort: 7, chromaSubsampling: "4:4:4" };
const webp = { nearLossless: true, quality: 70, effort: 6 };

const full = ["dashboard", "account"];
const widths = [1080, 1440, 2880];

const crops = [
  // Find: the accounts list (company, industry, location).
  { from: "dashboard", name: "find", left: 548, top: 462, width: 1280, height: 800 },
  // Research: the account's title and research card.
  { from: "account", name: "research", left: 536, top: 136, width: 1368, height: 855 },
  // Research: the fit score strip from the same record.
  { from: "account", name: "fit", left: 1930, top: 1188, width: 869, height: 270 },
  // Send: the drafted first email.
  { from: "account", name: "send", left: 536, top: 980, width: 1312, height: 820 },
  // Send: the approve / skip / research-again controls.
  { from: "account", name: "approve", left: 2094, top: 167, width: 705, height: 113 },
];

const kb = async (file) => `${Math.round((await stat(file)).size / 1024)} KB`;

await mkdir(path.join(dir, "story"), { recursive: true });

for (const name of full) {
  const src = path.join(dir, `${name}.png`);
  for (const w of widths) {
    const out = path.join(dir, `${name}-${w}.avif`);
    await sharp(src).resize({ width: w }).avif(avif).toFile(out);
    console.log(path.basename(out), await kb(out));
  }
  const out = path.join(dir, `${name}-1440.webp`);
  await sharp(src).resize({ width: 1440 }).webp(webp).toFile(out);
  console.log(path.basename(out), await kb(out));
}

for (const c of crops) {
  const src = path.join(dir, `${c.from}.png`);
  const box = { left: c.left, top: c.top, width: c.width, height: c.height };
  for (const [ext, encode] of [
    ["avif", (s) => s.avif(avif)],
    ["webp", (s) => s.webp(webp)],
  ]) {
    const out = path.join(dir, "story", `${c.name}.${ext}`);
    await encode(sharp(src).extract(box)).toFile(out);
    console.log(`story/${path.basename(out)}`, `${c.width}x${c.height}`, await kb(out));
  }
}
