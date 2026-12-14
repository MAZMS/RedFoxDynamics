// Makes the web versions of the real app screenshots in public/screenshots/.
//
//   node scripts/optimize-screenshots.mjs
//
// Run it by hand after replacing a PNG, and commit what it writes. The Docker build never runs it.
// `sharp` is not a dependency of this project; it is found in node_modules because Next installs it.
//
// It only resizes, crops and re-encodes. Nothing is drawn onto the screenshots.
//   - Full images at up to three widths (AVIF), plus one WebP for browsers without AVIF. The widths
//     match shotWidths() in components/Picture.tsx: 1080, 1440 and the PNG's own width.
//   - Close-up crops for the pinned story on the home page (components/ProductStory.tsx). Crop
//     boxes are in pixels of the PNG they are cut from; if the app layout changes, re-capture and
//     adjust them here, and keep the sizes in ProductStory.tsx in step.
//
// A PNG that is not there is skipped with a note, so the script can run while only some of the
// pictures have been captured. Set the matching `src` in lib/site.ts once a picture exists.

import { access, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "screenshots");

// Full chroma (4:4:4) keeps thin orange-on-black text and bars sharp.
const avif = { quality: 58, effort: 7, chromaSubsampling: "4:4:4" };
const webp = { nearLossless: true, quality: 70, effort: 6 };

// HQ in the live app: the office floor, a chat with the assistant, and the world view.
const full = ["floor", "chat", "globe"];

// chat-ask.png is the same chat scrolled up to the boss's question. It is only a source for the
// Talk close-up, so no full-size web versions are made from it.
const crops = [
  // Talk: the boss's question to the assistant and the start of her answer.
  { from: "chat-ask", name: "talk", left: 0, top: 0, width: 1280, height: 800 },
  // Hire: one room (USA), four people at their desks, centred.
  { from: "floor", name: "hire", left: 745, top: 0, width: 1280, height: 800 },
  // Work: two market rooms (Canada and UK), centred.
  { from: "floor", name: "work", left: 425, top: 440, width: 1280, height: 800 },
  // Report: the end of the assistant's update, with her numbered decisions.
  { from: "chat", name: "report", left: 934, top: 245, width: 1280, height: 800 },
];

const kb = async (file) => `${Math.round((await stat(file)).size / 1024)} KB`;
const exists = (file) => access(file).then(() => true, () => false);

await mkdir(path.join(dir, "story"), { recursive: true });

for (const name of full) {
  const src = path.join(dir, `${name}.png`);
  if (!(await exists(src))) {
    console.log(`${name}.png is not there yet: skipped`);
    continue;
  }
  const own = (await sharp(src).metadata()).width;
  const widths = [...new Set([1080, 1440, own].filter((w) => w <= own))];
  for (const w of widths) {
    const out = path.join(dir, `${name}-${w}.avif`);
    await sharp(src).resize({ width: w }).avif(avif).toFile(out);
    console.log(path.basename(out), await kb(out));
  }
  const w = Math.min(1440, own);
  const out = path.join(dir, `${name}-${w}.webp`);
  await sharp(src).resize({ width: w }).webp(webp).toFile(out);
  console.log(path.basename(out), await kb(out));
}

for (const c of crops) {
  const src = path.join(dir, `${c.from}.png`);
  if (!(await exists(src))) {
    console.log(`story/${c.name}: ${c.from}.png is not there yet: skipped`);
    continue;
  }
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
