/*
 * Shared by the films whose picture is generated footage ("Fog of War", the anime cut of "The Wrong
 * Map"). A film has a spec of shots and a state file listing the clips made for each one
 * (scripts/fog-gen.mjs writes both). This turns a film's list of cut points into cuts, and finds the
 * clip file a shot plays.
 */

/** Where in its clip a shot starts (seconds) and how fast it plays. */
export type Playback = { start: number; rate: number };
type Playing = { start?: number; rate?: number };
export type Play = Record<string, Playing>;

/** `tall` is how the vertical clip plays when the film is vertical and such a clip exists. */
export type Cut = Playback & { shot: string; scene: string; from: number; to: number; tall: Playback };

/** A clip to play, or a still to hold with a slow camera move when no usable clip exists. */
export type Zoom = number | { scale: number; origin: string };
export type Clip = { src: string; native: boolean; focusX: number; still?: boolean; zoom?: Zoom };

/**
 * [shot, first frame] and, when the same shot is used a second time, how it plays there. `tall` is
 * for the vertical take when it needs a different part of its clip than the wide one.
 */
export type Point = [shot: string, from: number, play?: Playing & { tall?: Playing }];

/** A clip that belongs to another film, used here under a name of its own. Paths are under public/. */
export type Borrowed = Record<string, { act: string; wide: string; tall?: string; seconds: number; focusX?: number }>;

type ShotSpec = { id: string; act: string; focusX?: number; seconds?: number };
export type ShotsSpec = { media?: string; video: { durationSeconds: number }; shots: ShotSpec[] };
export type ShotsState = { shots: Record<string, { files: string[] } | undefined> };

export function createEdit({
  spec,
  state,
  fps,
  tier,
  take = {},
  play = {},
  playTall = {},
  stills = [],
  borrowed = {},
  zoom = {},
}: {
  spec: ShotsSpec;
  state: ShotsState;
  fps: number;
  /** Which generation of clips to play ("draft", "final"). */
  tier: string;
  /** The take used for a shot (1 = the first one made), keyed "shot@16x9" or "shot@9x16". */
  take?: Record<string, number>;
  play?: Play;
  /** Vertical clips are separate takes with their own timing; unlisted shots use `play`. */
  playTall?: Play;
  /** Shots shown as their keyframe with a slow camera move instead of a clip. */
  stills?: string[];
  borrowed?: Borrowed;
  /**
   * Enlarges a shot slightly (1.04 = 4%) to push a black bar or a stray edge out of frame. Given an
   * origin ("100% 100%" = bottom right), the enlargement grows away from that corner, which cuts
   * the opposite edges off.
   */
  zoom?: Record<string, Zoom>;
}) {
  const SHOTS = Object.fromEntries(spec.shots.map((s) => [s.id, s]));
  const known = (shot: string) => SHOTS[shot] ?? borrowed[shot];
  const clipSeconds = (shot: string) => borrowed[shot]?.seconds ?? SHOTS[shot].seconds ?? spec.video.durationSeconds;
  const media = spec.media ?? "fog";

  /**
   * Turns a list of cut points into cuts, each running to the next one (the last to `end`).
   * A cut may not ask for more of a clip than exists, or the picture would freeze. With `stretch`, a
   * cut that is a little too long plays its clip slightly slower instead; without it, that is an error.
   */
  function makeCuts(points: Point[], end: number, opts: { stretch?: boolean; play?: Play; tall?: Play } = {}): Cut[] {
    const wideBy = opts.play ?? play;
    const tallBy = opts.tall ?? playTall;
    return points.map(([shot, from, own], i) => {
      const to = i + 1 < points.length ? points[i + 1][1] : end;
      if (!known(shot)) throw new Error(`Cut "${shot}" is not a shot in the film's shots.spec.json`);
      if (to <= from) throw new Error(`Cut "${shot}" ends before it starts (${from} to ${to})`);
      const seconds = (to - from) / fps;
      const fit = ({ start = 0, rate = 1 }: Playing, which: string): Playback => {
        // A still has no length to run out of.
        if (stills.includes(shot)) return { start: 0, rate: 1 };
        const have = clipSeconds(shot) - start - 0.05;
        if (seconds * rate <= have) return { start, rate };
        if (!opts.stretch || have / seconds < 0.7) throw new Error(`Cut "${shot}" (${which}) needs ${(seconds * rate).toFixed(2)}s from ${start}s in, but the clip is ${clipSeconds(shot)}s long`);
        return { start, rate: have / seconds };
      };
      const wide = fit(own ?? wideBy[shot] ?? {}, "wide");
      return { shot, scene: known(shot).act, from, to, ...wide, tall: fit(own?.tall ?? own ?? tallBy[shot] ?? wideBy[shot] ?? {}, "vertical") };
    });
  }

  /**
   * The clip file for a shot in this frame shape. A vertical film uses a vertical clip when one was
   * made and otherwise crops the wide one around the shot's focus point.
   */
  function clipFor(shot: string, vertical: boolean): Clip | null {
    const lent = borrowed[shot];
    if (lent) return vertical && lent.tall ? { src: lent.tall, native: true, focusX: lent.focusX ?? 0.5 } : { src: lent.wide, native: !vertical, focusX: lent.focusX ?? 0.5 };
    const focusX = SHOTS[shot]?.focusX ?? 0.5;
    if (stills.includes(shot)) return { src: `${media}/frames/${shot}-16x9.png`, native: !vertical, focusX, still: true };
    const pick = (ratio: string) => {
      const files = state.shots[`${shot}@${ratio}@${tier}`]?.files ?? [];
      const file = files[(take[`${shot}@${ratio}`] ?? 1) - 1] ?? files[0];
      return file ? file.replace(/^public\//, "") : null;
    };
    const tall = vertical ? pick("9x16") : null;
    if (tall) return { src: tall, native: true, focusX, zoom: zoom[`${shot}@9x16`] };
    const wide = pick("16x9");
    return wide ? { src: wide, native: !vertical, focusX, zoom: zoom[shot] } : null;
  }

  return { makeCuts, clipFor };
}
