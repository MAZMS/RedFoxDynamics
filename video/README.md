# Redfox Dynamics — launch video

A 75-second launch film (2250 frames @ 30fps) built in code with [Remotion](https://www.remotion.dev),
React, TypeScript and Tailwind v4. Narration, sound effects and the music bed are generated with the
ElevenLabs API and committed, so rendering never spends credits.

| Composition      | Size      | Use                                |
| ---------------- | --------- | ---------------------------------- |
| `RedfoxLaunch`   | 1920×1080 | Flagship 16:9 cut (site, LinkedIn, X) |
| `RedfoxVertical` | 1080×1920 | 9:16 cut for Reels, Shorts, TikTok |

Both render the same scenes; `useLayout()` switches to stacked layouts and larger type in vertical,
and keeps content out of the Reels/Shorts UI zones.

## Setup

```bash
cd video
npm install
cp .env.example .env   # then paste your ElevenLabs key; .env is gitignored
```

Requires Node 20.12+ (tested on Node 24). The first render downloads Chrome Headless Shell (~130 MB).

## Preview

```bash
npm run dev            # Remotion Studio at http://localhost:3000
```

## Render

```bash
npm run render:16x9    # → out/redfox-launch-16x9.mp4
npm run render:9x16    # → out/redfox-vertical-9x16.mp4
npm run render         # both
npm run master         # → out/final/*.mp4, loudness-normalized to -14 LUFS / -1.5 dBTP
npm run release        # render both + master
```

Post the files in `out/final/`. The raw render sits at about -19.5 LUFS (voice-led mix with headroom);
`master` runs a two-pass `loudnorm` with Remotion's bundled ffmpeg and copies the video stream untouched.

Equivalent raw commands:

```bash
npx remotion render RedfoxLaunch   out/redfox-launch-16x9.mp4
npx remotion render RedfoxVertical out/redfox-vertical-9x16.mp4
```

Review stills for both cuts (one bundle, many frames):

```bash
npm run stills                    # default key frames → out/stills/
npm run stills -- 140 236 1650    # specific frames
```

## Audio (ElevenLabs)

Everything audible is defined in [`audio.spec.json`](audio.spec.json): narration lines with their start
frame and the longest window they may occupy, sound-effect prompts, and the music composition plan.

```bash
npm run audio                       # generate anything missing or changed (cached by content hash)
npm run audio -- --redo=s03,sfx:tick,music   # regenerate specific items
npm run audio:force                 # regenerate everything (spends credits)
```

The script writes mp3s to `public/audio/` and `src/audio/manifest.json` (start frames, durations and
per-word timestamps). It fails if a narration line runs past its window; tighten the line or set a
per-line `"speed"` (0.95–1.1).

- **Voice:** Brian (`nPczCjzI2devNBz1zQrb`), model `eleven_multilingual_v2`
- **SFX:** `/v1/sound-generation`, 11 short clips
- **Music:** `/v1/music`, `music_v2` composition plan sized to the scene lengths (75s), ducked under the voice

On-screen beats are synced to the narration: `src/cues.ts` reads the word timestamps from the manifest
(e.g. the signal feed rows land on "funding", "hires", "leadership"; the classifier snaps on "intent").
Re-recording a line moves its visuals with it. `src/AudioLayer.tsx` lists every audio event with its frame.

## Timeline

| Frames    | Scene             | Beat |
| --------- | ----------------- | ---- |
| 0–240     | `Scene01_Noise`   | Broken outbound piles up and glitches; hard cut at f140 to "Outbound isn't dead. **Blind** outbound is." |
| 240–480   | `Scene02_Reveal`  | Chevron draws, `REDFOX DYNAMICS` tracks in, tag decodes |
| 480–840   | `Scene03_Recon`   | `01 / RECON`: live signal feed, lock on Kestrel Cloud |
| 840–1200  | `Scene04_Enrich`  | `02 / ENRICH`: enriched contact + signal-grounded email typewriter |
| 1200–1530 | `Scene05_Execute` | `03 / EXECUTE`: engine → 4 isolated senders → primary inbox |
| 1530–1860 | `Scene06_Handoff` | `04 / THE REPLY LINE`: reply → WARM INTENT → handoff brief |
| 1860–2100 | `Scene07_Vision`  | Camera pulls back to the three moves; "One engine. Zero tool sprawl." |
| 2100–2250 | `Scene08_Outro`   | Mark, wordmark, `redfoxdynamics.tech`, `Request Sandbox Access →` |

Scene boundaries live in `src/timeline.ts`; brand tokens in `src/theme.ts` and `src/index.css`.

## Brand rules

- Background `#050505`, surfaces `#0E0E10`, hairlines `#222226`, text `#F5F5F5` / `#8A8A93`.
- Ember `#E84C1E` only for the mark, live/active signals and the CTA. Green `#22C55E` only for health/verified.
- Motion: `spring({ damping: 200 })`, no overshoot; hard cuts between scenes; all randomness uses
  Remotion's seeded `random()` so every render is frame-identical.

## Licensing

Remotion is free for individuals and companies with up to 3 employees; larger teams need a company
license (see [remotion.dev/license](https://www.remotion.dev/license)). Audio generated with ElevenLabs is
covered by your ElevenLabs plan's commercial terms.
