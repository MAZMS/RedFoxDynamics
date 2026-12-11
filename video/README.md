# Redfox Dynamics — "Operation: First Reply"

A 75-second launch film (2250 frames @ 30fps) built in code with [Remotion](https://www.remotion.dev),
React, TypeScript and Tailwind v4. It plays as a tactical mission: the buyer's inbox is under attack,
Redfox finds the one account that is ready, arms a signal-grounded email, fires it through every
filter, and lands the reply. Narration (two voices), sound design and the score are generated with the
ElevenLabs API and committed, so rendering never spends credits.

How it holds attention: a hook in the first second, a goal stated up front ("Operation: First Reply"),
a challenge to the viewer ("Can you spot them?"), a real person with stakes (Elena, 147 unread),
visual jokes, a suspense beat with the music cut out ("Elena is typing…") that releases on the score's
return hit, and an open loop at the end (Operations 02 and 03 still classified). Word-by-word captions
carry the story with the sound off.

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
npm run audio -- --redo=n07,sfx:tick,music   # regenerate specific items
npm run audio:force                 # regenerate everything (spends credits)
```

The script writes mp3s to `public/audio/` and `src/audio/manifest.json` (start frames, durations and
per-word timestamps). It fails if a line runs past its window; tighten the line or move its `startFrame`.

- **Narrator:** Brian (`nPczCjzI2devNBz1zQrb`), `eleven_v4` with audio tags (`[whispers]`, `[excited]`, ...)
- **Mission control:** Alice (`Xb7hH8MSUJpSbSDYk0k2`), `eleven_multilingual_v2`, radio-filtered with a local ffmpeg
- **SFX:** `/v1/sound-generation`, 25 clips (stamps, radar pings, gates, launch, heartbeat, ...)
- **Music:** `/v1/music`, `music_v2` composition plan; ducked under every line and pulled to near-silence
  under the thesis so the logo lock-on lands as a drop

On-screen beats are synced to the narration: `src/cues.ts` reads the word timestamps from the manifest
(the signals load on "Redfox", "writes", "one"; the gates open on "Through every filter"; WARM INTENT
snaps on "Warm"). Re-recording a line moves its visuals with it. `src/AudioLayer.tsx` lists every audio
event with its frame. Lines with `"caption": false` are carried by on-screen typography instead of captions.

## Timeline

| Frames    | Scene             | Beat |
| --------- | ----------------- | ---- |
| 0–400     | `Scene01_Attack`  | "This is your buyer's inbox. It's under attack." Spam missiles, "IT DIDN'T.", "×47 IDENTICAL", reply rate crashes to 1.4%, CRT power-off → "Outbound isn't dead. **Blind** outbound is." |
| 400–600   | `Scene02_Reveal`  | Reticle locks into the chevron on the drop (f440); "It doesn't spray. It hunts." |
| 600–960   | `Scene03_Recon`   | "OPERATION: FIRST REPLY" → radar: "Can you spot them?" → 3 signals flare → TARGET ACQUIRED |
| 960–1290  | `Scene04_Enrich`  | Elena's dossier (147 unread, 3-second attention) → signals load like rounds → email writes itself → ARMED |
| 1290–1530 | `Scene05_Execute` | SEND → chase cam through owned senders, SPF/DKIM/DMARC, spam wall → slow-mo → DELIVERED |
| 1530–1902 | `Scene06_Handoff` | "Elena is typing…" (music out) → reply on the hit (f1678) → WARM INTENT → MISSION SUCCESS → handoff → "AI hunts. Humans close." |
| 1902–2116 | `Scene07_Vision`  | Operations board: 01 MISSION COMPLETE, 02 and 03 declassify as named; "One engine. Zero tool sprawl." |
| 2116–2250 | `Scene08_Outro`   | Mark, wordmark, `redfoxdynamics.tech`, "Your mission starts now.", `Request Sandbox Access →` |

Overlays: `components/HUD.tsx` (corner brackets, mission clock, REC, phase), `components/Captions.tsx`,
and global shakes/flashes from `SHAKES`/`FLASHES` in `src/cues.ts`.

Scene boundaries live in `src/timeline.ts`; brand tokens in `src/theme.ts` and `src/index.css`.

## Brand rules

- Background `#050505`, surfaces `#0E0E10`, hairlines `#222226`, text `#F5F5F5` / `#8A8A93`.
- Ember `#E84C1E` only for the mark, live/active signals and the CTA. Green `#22C55E` only for health/verified.
- Mission accents stay in palette: stamps use the brand ember (targets, success), green (delivered,
  complete) or muted red (spam); no new colors.
- Motion: `spring({ damping: 200 })` entrances, camera shake and flashes only on story impacts; all
  randomness uses Remotion's seeded `random()` so every render is frame-identical.

## Licensing

Remotion is free for individuals and companies with up to 3 employees; larger teams need a company
license (see [remotion.dev/license](https://www.remotion.dev/license)). Audio generated with ElevenLabs is
covered by your ElevenLabs plan's commercial terms.

---

# Z's origin story: "The Wrong Map"

A second film in this project: Z's founder story, 3:45, in eight chapters. It lives in `src/story/` and
does not touch the launch film. Script and answers: [`founder-story/SCRIPT.md`](founder-story/SCRIPT.md).

| Composition      | Size      | Use                         |
| ---------------- | --------- | --------------------------- |
| `ZStory`         | 1920×1080 | YouTube, LinkedIn, the site |
| `ZStoryVertical` | 1080×1920 | TikTok, Facebook, long Reels |

How it works:

- **The voice sets the timing.** `npm run story:audio` generates each narration line in Z's cloned voice
  (ElevenLabs), then lays the lines end to end with the pauses set in `founder-story/story.spec.json`.
  Scene lengths and every on-screen beat come from the word timestamps (`src/story/timeline.ts`), so
  re-recording a line re-times the picture.
- **The score is composed to the cut.** `npm run story:audio -- --music` asks for one music section per
  story beat, each exactly as long as its scene. Run it again after any change that moves the timeline.
- **The map is real.** `scripts/build-story-map.mjs` extracts coastlines from Natural Earth (public
  domain) into `src/story/mapData.ts`.

```bash
npm run story:audio                  # narration + sfx (cached; only changed lines cost credits)
npm run story:audio -- --redo=k1     # re-record one line
npm run story:audio -- --music       # re-compose the score to the current timeline
npm run story:audio -- --dry         # re-lay out the timeline from cached audio, no API calls
npm run story:sheet -- check 300 900 # contact sheets of chosen frames, both cuts → out/story/sheets/
npm run story:release                # render both cuts and master them → out/final/z-story-*.mp4
```

## The 60-second cut

`ZShort` (1080×1920) and `ZShortWide` (1920×1080) are a 58-second version for Reels, Shorts and TikTok.
It has its own narration and score (`founder-story/short.spec.json`) but no pictures of its own: it is an
edit of the main film. `src/story/Short.tsx` holds an edit list where each entry plays a stretch of one
main-film scene, re-timed so the beat lands on the word that names it. Sound effects, shakes and flashes
follow their pictures across. Change a scene in the main film and the short picks it up.

`ZShortSafe` and `ZShortSafeWide` are the public-safe version of the short, for posting: no places, age,
private notes, account handles or client details. Narration: `founder-story/short-safe.spec.json`;
`npm run safe:audio`, `npm run safe:release` → `out/final/z-public-*.mp4`.

```bash
npm run short:audio                  # the short's narration (add -- --music to re-compose its score)
npm run short:release                # render both formats and master them → out/final/z-short-*.mp4
```

## Background clips, real data and the logo

- **AI clips.** Seven clips generated with fal.ai live in `public/story/plates/*.mp4`. The film plays
  them from image sequences, so run `npm run story:plates` once after cloning (the frames are
  gitignored). They are dimmed illustrations behind the graphics, not footage of real events.
- **GitHub data.** `src/story/github.json` is Z's contribution calendar, read with `gh api graphql` as the
  account owner on 2026-12-08. The turn chapter draws it.
- **Company of Heroes logo.** `public/story/coh-logo.png` is the publisher's logo (Relic / SEGA), shown
  once to name a game Z plays.

## Rendering on a machine that is short on memory

A full-speed render was once stopped by the system for low memory. `npm run story:sections` renders the
main film in three sections split at scene cuts, renders the soundtrack once, and joins them. It is
resumable: each run does the next missing piece.

```bash
npm run story:sections -- --clean    # after any change
npm run story:sections -- --all      # or run it repeatedly without --all, one piece per run
npm run story:master                 # → out/final/
```

Narration pace is set by `tempo` in the spec (1.12 = 12% faster than recorded, pitch kept); single lines
can override it.

## The anime cut

The same film and the same public-safe short with a new picture: 73 generated anime shots cut to the
narration, in place of the graphics drawn in code. Narration, score and timing are the original's and
nothing was re-recorded. The main character's face is never shown. Rules, cast and how each shot is
made: [`founder-story/ANIME.md`](founder-story/ANIME.md).

- `ZStoryAnime` (1920×1080) and `ZStoryAnimeVertical` (1080×1920): the 4:53 film. Private, like the
  original: its narration gives Z's name, birthday, family and cities.
- `ZShortSafeAnime` (1080×1920) and `ZShortSafeAnimeWide` (1920×1080): the 55-second public-safe short,
  the one made for posting.

The shots come from the same generator as "Fog of War" (below), pointed at this film's spec with
`--film=founder-story`. The edit is in `src/story/anime/`: `edit.ts` is the film's cut list (each cut
point is a narration word), `shortEdit.ts` the short's. The original audio runs at 30 frames a second
and the generated clips at 24, so `timeline.ts` converts the timeline rather than the footage.

```bash
npm run anime:frames                 # keyframes (cached; add -- --ratio=9x16 for the vertical ones)
npm run anime:shots                  # animate them (add -- --ratio=9x16 for the vertical takes)
npm run anime:ledger                 # what has been spent, against the spec's cap
npm run anime:release                # render and master all four → out/final/z-story-anime-*.mp4, z-public-anime-*.mp4
```

After regenerating a shot, look at it once a second before using it (a face turning into view, writing,
a real place), then set its take, start point or crop in `src/story/anime/edit.ts`.

---

# "Fog of War"

A third film: what Redfox does, told as an anime war story, plus four 15-second unit shorts. A commander
fights blind in fog; the Redfox company arrives; four units do the four steps of the product. Script,
rules and the site line behind each claim: [`fog-of-war/SCRIPT.md`](fog-of-war/SCRIPT.md). Upload sheet:
[`fog-of-war/youtube.md`](fog-of-war/youtube.md).

| Composition        | Size      | Use                                   |
| ------------------ | --------- | ------------------------------------- |
| `FogOfWar`         | 1920×1080 | The film, 1:11 (YouTube, the site)    |
| `FogOfWarVertical` | 1080×1920 | The film for Reels and TikTok         |
| `FogUnitRecon`, `FogUnitIntel`, `FogUnitDispatch`, `FogUnitSignals` | 1080×1920 | One Short per product step |
| `FogThumb`         | 1280×720  | The YouTube thumbnail (a still)       |

Unlike the other two films, the picture is generated footage, at 24fps:

- **Keyframes and shots.** `scripts/fog-gen.mjs` draws a still for each shot with a Gemini image model,
  then animates it with Veo, both on Vertex AI in the Google Cloud project named in
  `fog-of-war/shots.spec.json` (sign in with `gcloud auth login` first). Prompts, the style rules and
  the cast are in that spec. Stills and clips land in `public/fog/`, which is not in git; the clips are
  also kept in the project's storage bucket.
- **It costs money.** Every paid call is written to `fog-of-war/ledger.json`, and the script refuses to
  start work that would pass `--cap` (default $120). `--dry` prints the plan and its cost. A request
  that was started is remembered until collected, so an interrupted run is never paid for twice.
- **Voice, effects, score.** `scripts/generate-story-audio.mjs --film=film` (and `--film=units` for the
  shorts), exactly as for the origin story. An effect's `level` and a score section's `gain` in the spec
  balance the mix without asking ElevenLabs again.
- **The edit.** `src/fog/edit.ts` lists which shot is on screen when (cut points are narration words),
  which take of each shot is used, and which stretch of its 8-second clip plays. Check those after
  regenerating a shot.

```bash
npm run fog:frames                         # reference images and keyframes (add -- --ratio=9x16 for vertical)
npm run fog:shots -- --tier=draft          # animate on the cheap model while cutting
npm run fog:shots -- --tier=final          # full quality; add --ratio=9x16 for the vertical takes
npm run fog:shots -- --tier=final --only=riders --more   # one more take of one shot
npm run fog:ledger                         # what has been spent
npm run fog:audio                          # narration and effects (add -- --music to compose the score)
npm run fog:units                          # the shorts' narration
npm run fog:release                        # render all six videos, master them, write the .srt files
npm run fog:release -- --clean             # after any change
npm run fog:thumb                          # the thumbnail
```

Rules worth keeping: the enemy is the fog, never the companies being contacted; ember orange appears
only when Redfox does; nothing may read as a real army or as an agency doing the work for you; the
image and video models never draw the logo or any writing (the real mark and all text are set in the
edit).
