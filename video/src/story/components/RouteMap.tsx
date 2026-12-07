import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { MONO } from "../../fonts";
import { alpha } from "../../theme";
import { PH, WIDE } from "../mapData";
import { S } from "../theme";

/** Equirectangular projection, corrected for the latitude of the Philippines. Map units are degrees. */
const COS = Math.cos((12 * Math.PI) / 180);
const proj = (lon: number, lat: number): [number, number] => [(lon - 80) * COS, 15 - lat];
const toPath = (rings: number[][]) =>
  rings
    .map((r) => {
      let d = "";
      for (let i = 0; i < r.length; i += 2) {
        const [x, y] = proj(r[i], r[i + 1]);
        d += `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
      }
      return d + "Z";
    })
    .join("");
const WIDE_D = toPath(WIDE);
const PH_D = toPath(PH);

/** The detailed coastline covers this box; the coarse one is hidden inside it once zoomed in. */
const PH_BOX = [115.5, 3.5, 128.5, 21.5] as const;
const [bx0, by0] = proj(PH_BOX[0], PH_BOX[3]);
const [bx1, by1] = proj(PH_BOX[2], PH_BOX[1]);
const BOX_D = `M${bx0} ${by0}H${bx1}V${by1}H${bx0}Z`;
const OUTSIDE_D = `M-200 -200H200V200H-200Z${BOX_D}`;

export const PLACES = {
  saudi: { lon: 45.1, lat: 23.9, name: "Saudi Arabia", dx: 0, dy: -30, anchor: "middle" },
  manila: { lon: 120.98, lat: 14.6, name: "Manila", dx: 20, dy: 7, anchor: "start" },
  davao: { lon: 125.61, lat: 7.07, name: "Davao", dx: 20, dy: 7, anchor: "start" },
  jolo: { lon: 121.0, lat: 6.05, name: "Jolo, Sulu", dx: -18, dy: 34, anchor: "end" },
  zamboanga: { lon: 122.07, lat: 6.91, name: "Zamboanga City", dx: -20, dy: -18, anchor: "end" },
} as const;
export type PlaceId = keyof typeof PLACES;
/** The order Z lived in them. */
export const ROUTE: PlaceId[] = ["saudi", "manila", "davao", "jolo", "zamboanga"];

/** A view of the map: geographic point (lon, lat) sits at screen point (x, y), at k pixels per degree. */
export type Camera = { x: number; y: number; lon: number; lat: number; k: number };

export function fit(box: readonly [number, number, number, number], rect: { x: number; y: number; w: number; h: number }): Camera {
  const [x0, y0] = proj(box[0], box[3]);
  const [x1, y1] = proj(box[2], box[1]);
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2, lon: (box[0] + box[2]) / 2, lat: (box[1] + box[3]) / 2, k: Math.min(rect.w / (x1 - x0), rect.h / (y1 - y0)) };
}

export function mix(a: Camera, b: Camera, t: number): Camera {
  const l = (p: number, q: number) => p + (q - p) * t;
  return { x: l(a.x, b.x), y: l(a.y, b.y), lon: l(a.lon, b.lon), lat: l(a.lat, b.lat), k: a.k * Math.pow(b.k / a.k, t) };
}

export function toScreen(cam: Camera, lon: number, lat: number): [number, number] {
  const [X, Y] = proj(lon, lat);
  const [X0, Y0] = proj(cam.lon, cam.lat);
  return [cam.x + (X - X0) * cam.k, cam.y + (Y - Y0) * cam.k];
}

/** Views used by the scenes, per aspect ratio. */
export function views(vertical: boolean) {
  return {
    wide: fit([36, -3, 130, 35], vertical ? { x: 36, y: 330, w: 1008, h: 620 } : { x: 70, y: 150, w: 1780, h: 700 }),
    ph: fit([116.5, 4.2, 127.5, 19.5], vertical ? { x: 120, y: 290, w: 840, h: 740 } : { x: 900, y: 130, w: 900, h: 740 }),
  };
}

type Pt = [number, number];
/** A leg of the journey as a gentle arc: start, control point, end. */
function leg(a: Pt, b: Pt, bend: number): [Pt, Pt, Pt] {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return [a, [mx + dy * bend, my - dx * bend], b];
}
const along = ([a, c, b]: [Pt, Pt, Pt], t: number): Pt => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

export const RouteMap: React.FC<{
  cam: Camera;
  /** Draw progress (0..1) of each leg: Saudi→Manila, Manila→Davao, Davao→Jolo, Jolo→Zamboanga. */
  legs: number[];
  /** Visibility (0..1) of each pin and its label. */
  pins: Partial<Record<PlaceId, number>>;
  /** Draw progress of the dashed "next" leg, Zamboanga → Manila. */
  next?: number;
  /** Extra line under a place name. */
  notes?: Partial<Record<PlaceId, string>>;
  color?: string;
  opacity?: number;
  labels?: number;
  /** Only this vertical band of the frame is shown (soft edges). Used in 9:16, where the wide view is taller than the map data. */
  band?: [number, number];
}> = ({ cam, legs, pins, next = 0, notes = {}, color = S.gold, opacity = 1, labels = 1, band }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [X0, Y0] = proj(cam.lon, cam.lat);
  const transform = `translate(${cam.x} ${cam.y}) scale(${cam.k}) translate(${-X0} ${-Y0})`;
  const detail = Math.max(0, Math.min(1, (cam.k - 20) / 14));
  const land = { fill: "#10131D", stroke: S.lineStrong, strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const };
  const pts = Object.fromEntries(ROUTE.map((id) => [id, toScreen(cam, PLACES[id].lon, PLACES[id].lat)])) as Record<PlaceId, Pt>;
  const paths = ROUTE.slice(1).map((id, i) => leg(pts[ROUTE[i]], pts[id], i === 0 ? 0.16 : 0.12));
  const nextLeg = leg(pts.zamboanga, pts.manila, -0.22);
  const head = legs.findIndex((p) => p > 0 && p < 1);
  const d = ([a, c, b]: [Pt, Pt, Pt]) => `M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  const fs = width > height ? 30 : 28;
  const mask = band ? `linear-gradient(180deg, transparent ${band[0] - 90}px, black ${band[0]}px, black ${band[1]}px, transparent ${band[1] + 90}px)` : undefined;

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity, maskImage: mask, WebkitMaskImage: mask }}>
      <defs>
        <clipPath id="rm-outside">
          <path d={OUTSIDE_D} clipRule="evenodd" />
        </clipPath>
        <clipPath id="rm-inside">
          <path d={BOX_D} />
        </clipPath>
      </defs>
      <g transform={transform}>
        {Array.from({ length: 13 }, (_, i) => 20 + i * 10).map((lon) => (
          <line key={`m${lon}`} x1={proj(lon, 0)[0]} x2={proj(lon, 0)[0]} y1={-40} y2={40} stroke={alpha(S.fg, 0.045)} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}
        {Array.from({ length: 7 }, (_, i) => -20 + i * 10).map((lat) => (
          <line key={`p${lat}`} y1={proj(0, lat)[1]} y2={proj(0, lat)[1]} x1={-80} x2={80} stroke={alpha(S.fg, 0.045)} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}
        <path d={WIDE_D} {...land} clipPath="url(#rm-outside)" />
        {detail < 1 && <path d={WIDE_D} {...land} clipPath="url(#rm-inside)" opacity={1 - detail} />}
        {detail > 0 && <path d={PH_D} {...land} clipPath="url(#rm-inside)" opacity={detail} />}
      </g>

      {paths.map((p, i) =>
        legs[i] > 0 ? (
          <path key={i} d={d(p)} fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - legs[i]} style={{ filter: `drop-shadow(0 0 8px ${alpha(color, 0.7)})` }} />
        ) : null,
      )}
      {next > 0 && (
        <>
          <mask id="rm-next">
            <path d={d(nextLeg)} fill="none" stroke="white" strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - next} />
          </mask>
          <path d={d(nextLeg)} fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeDasharray="4 12" strokeDashoffset={-frame * 0.9} mask="url(#rm-next)" style={{ filter: `drop-shadow(0 0 8px ${alpha(color, 0.7)})` }} />
        </>
      )}
      {head >= 0 && (
        <circle cx={along(paths[head], legs[head])[0]} cy={along(paths[head], legs[head])[1]} r={6} fill={S.fg} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      )}

      {ROUTE.map((id, i) => {
        const v = pins[id] ?? 0;
        if (v <= 0) return null;
        const [x, y] = pts[id];
        const P = PLACES[id];
        const pulse = ((frame + i * 9) % 45) / 45;
        return (
          <g key={id} opacity={v}>
            <circle cx={x} cy={y} r={8 + pulse * 20} fill="none" stroke={color} strokeWidth={1.5} opacity={0.7 * (1 - pulse)} />
            <circle cx={x} cy={y} r={7 + (1 - v) * 14} fill={color} style={{ filter: `drop-shadow(0 0 10px ${alpha(color, 0.8)})` }} />
            <circle cx={x} cy={y} r={2.6} fill={S.bg} />
            <g opacity={labels * (id === "saudi" || width > height ? 1 : Math.max(0, Math.min(1, (cam.k - 14) / 8)))}>
              <text x={x + P.dx} y={y + P.dy} textAnchor={P.anchor} fontFamily={MONO} fontSize={fs} fontWeight={700} letterSpacing="0.14em" fill={S.fg} stroke={S.bg} strokeWidth={6} paintOrder="stroke" style={{ textTransform: "uppercase" }}>
                {`0${i + 1}  ${P.name}`}
              </text>
              {notes[id] && (
                <text x={x + P.dx} y={y + P.dy + (P.dy < 0 ? -fs - 6 : fs + 6)} textAnchor={P.anchor} fontFamily={MONO} fontSize={fs * 0.78} letterSpacing="0.16em" fill={color} stroke={S.bg} strokeWidth={6} paintOrder="stroke" style={{ textTransform: "uppercase" }}>
                  {notes[id]}
                </text>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
};
