// Makes Sam's profile pictures from the portrait in brand/src/sam-portrait.jpg.
//
//   node scripts/make-sam-avatar.mjs [path-to-a-new-portrait]
//
// Run it by hand and commit what it writes; the Docker build never runs it. `sharp` is not a
// dependency of this project; it is found in node_modules because Next installs it.
//
// With a path, that picture first replaces brand/src/sam-portrait.jpg, re-encoded so none of the
// original file's metadata (camera, date, location) is kept. Every output is metadata-free too.
//   - public/sam/: small head-and-shoulders crops for the live demo card (AVIF, WebP, JPEG).
//   - brand/sam-avatar.jpg: 1024x1024, the picture to upload as the mailbox's profile photo.

import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const portrait = path.join(root, "brand", "src", "sam-portrait.jpg");
const site = path.join(root, "public", "sam");

// Head and shoulders, face centred, in pixels of the 2048x2048 portrait. Shown in a circle.
const crop = { left: 370, top: 30, width: 1300, height: 1300 };

const kb = async (file) => `${Math.round((await stat(file)).size / 1024)} KB`;
const report = async (file) => console.log(path.relative(root, file), await kb(file));

const replacement = process.argv[2];
if (replacement) {
  const clean = await sharp(replacement).rotate().jpeg({ quality: 92, mozjpeg: true }).toBuffer();
  await sharp(clean).toFile(portrait);
  await report(portrait);
}

await mkdir(site, { recursive: true });
const face = await sharp(portrait).extract(crop).toBuffer();

for (const w of [128, 256]) {
  const out = path.join(site, `sam-${w}.avif`);
  await sharp(face).resize(w, w).avif({ quality: 60, effort: 7 }).toFile(out);
  await report(out);
}
const webp = path.join(site, "sam-256.webp");
await sharp(face).resize(256, 256).webp({ quality: 82, effort: 6 }).toFile(webp);
await report(webp);
const jpg = path.join(site, "sam-256.jpg");
await sharp(face).resize(256, 256).jpeg({ quality: 82, mozjpeg: true }).toFile(jpg);
await report(jpg);

const mailbox = path.join(root, "brand", "sam-avatar.jpg");
await sharp(face).resize(1024, 1024).jpeg({ quality: 90, mozjpeg: true }).toFile(mailbox);
await report(mailbox);
