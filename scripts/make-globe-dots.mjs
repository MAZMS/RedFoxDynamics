// Makes public/globe/land.json: the dots the interactive globe on the home page draws for land
// (components/MarketGlobe.tsx).
//
//   node scripts/make-globe-dots.mjs [path/to/land-110m.json]
//
// Run it by hand if the dot spacing below changes, and commit what it writes. The Docker build
// never runs it.
//
// Source: Natural Earth 1:110m land (public domain), as packaged by world-atlas 2.0.2 (ISC). It is
// not a dependency of the site; by default the copy installed for the separate video project is
// read (video/node_modules/world-atlas). Nothing but land or sea is taken from it: no borders, no
// names, no places.
//
// Output: { step, dots: [lon*10, lat*10, lon*10, lat*10, ...] }, whole numbers, one pair per dot.
// Dots sit on rows of latitude, with fewer dots in a row nearer the poles, so they are evenly
// spaced on the sphere and not bunched up at the top and bottom.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = process.argv[2] || path.join(root, "video", "node_modules", "world-atlas", "land-110m.json");
const out = path.join(root, "public", "globe", "land.json");

/** Degrees between rows of dots, and between dots along the equator. */
const STEP = 1.7;

const topo = JSON.parse(await readFile(source, "utf8"));
const [sx, sy] = topo.transform.scale;
const [tx, ty] = topo.transform.translate;

// TopoJSON arcs are delta-encoded integer points: undo both steps to get [lon, lat].
const arcs = topo.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return [x * sx + tx, y * sy + ty];
  });
});

/** A ring is a list of arc indexes; a negative index (~i) means that arc, backwards. */
const ringOf = (indexes) =>
  indexes.flatMap((i, n) => {
    const points = i < 0 ? [...arcs[~i]].reverse() : arcs[i];
    return n === 0 ? points : points.slice(1);
  });

const polygons = topo.objects.land.geometries.flatMap((g) => (g.type === "Polygon" ? [g.arcs] : g.arcs)).map((rings) => {
  const decoded = rings.map(ringOf);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of decoded[0]) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { rings: decoded, box: [minX, minY, maxX, maxY] };
});

/** Even-odd test: inside the outer ring and not inside a hole. */
function inRing(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const isLand = (lon, lat) =>
  polygons.some(({ rings, box }) => lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3] && rings.reduce((inside, ring) => (inRing(ring, lon, lat) ? !inside : inside), false));

const dots = [];
let row = 0;
for (let lat = -90 + STEP / 2; lat < 90; lat += STEP, row++) {
  const count = Math.max(1, Math.round((360 * Math.cos((lat * Math.PI) / 180)) / STEP));
  for (let i = 0; i < count; i++) {
    // Every other row is shifted by half a dot, so the dots don't line up in columns.
    const lon = -180 + ((i + (row % 2 ? 0.5 : 0)) * 360) / count;
    if (isLand(lon, lat)) dots.push(Math.round(lon * 10), Math.round(lat * 10));
  }
}

await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, JSON.stringify({ step: STEP, dots }));
console.log(`${dots.length / 2} land dots at ${STEP}° -> ${path.relative(root, out)} (${Math.round(JSON.stringify({ step: STEP, dots }).length / 1024)} KB)`);
