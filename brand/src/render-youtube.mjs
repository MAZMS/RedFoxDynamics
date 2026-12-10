// Renders the YouTube channel art into brand/:
//   - youtube-banner.png     2560x1440, from brand/src/youtube-banner.html
//   - youtube-avatar.png     800x800, from brand/src/avatar.html (the same mark as everywhere else)
//   - youtube-watermark.png  150x150, the chevron on a transparent background (video watermark)
//
// Usage: node brand/src/render-youtube.mjs
// Needs Google Chrome (set CHROME to its path if it is not in the default place) and a network
// connection, because the banner loads Geist from Google Fonts.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "..");
const chrome = process.env.CHROME || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

function shoot(html, png, width, height, scale) {
  // A throwaway profile, so this never touches a Chrome that is already open.
  const profile = mkdtempSync(join(tmpdir(), "redfox-brand-"));
  try {
    execFileSync(chrome, [
      "--headless=new",
      `--user-data-dir=${profile}`,
      "--hide-scrollbars",
      "--no-first-run",
      `--window-size=${width},${height}`,
      `--force-device-scale-factor=${scale}`,
      "--virtual-time-budget=8000",
      `--screenshot=${png}`,
      pathToFileURL(join(here, html)).href,
    ], { stdio: "ignore" });
  } finally {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

shoot("youtube-banner.html", join(out, "youtube-banner.png"), 1280, 720, 2);
shoot("avatar.html", join(out, "youtube-avatar.png"), 400, 400, 2);

const mark = `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="-41 -37 150 150" fill="none">
  <path d="M4 4L34 26.5L64 4L34 70Z" stroke="#E84C1E" stroke-width="5" stroke-linejoin="miter" stroke-miterlimit="10"/>
</svg>`;
await sharp(Buffer.from(mark)).png().toFile(join(out, "youtube-watermark.png"));

for (const name of ["youtube-banner.png", "youtube-avatar.png", "youtube-watermark.png"]) {
  const meta = await sharp(join(out, name)).metadata();
  console.log(`${name}: ${meta.width}x${meta.height}`);
}
