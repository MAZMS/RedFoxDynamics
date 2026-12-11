# The Wrong Map, anime cut

The same film as [`SCRIPT.md`](SCRIPT.md) describes, with the same narration, score and timing, but
its picture is generated anime footage instead of graphics drawn in code. Nothing was re-recorded.

- **`ZStoryAnime` / `ZStoryAnimeVertical`:** the 4:53 film. **Private.** Its narration gives Z's full
  name, birthday, family and cities.
- **`ZShortSafeAnime` / `ZShortSafeAnimeWide`:** the 55-second public-safe short. This is the one made
  for posting.

Shots and prompts: [`shots.spec.json`](shots.spec.json) (73 shots). Clips are made with
`scripts/fog-gen.mjs --film=founder-story`; what each cost is in `ledger.json`. The edit is in
`src/story/anime/`: `edit.ts` holds the film's cut list and, per shot, which take plays, where in its
clip it starts, and any crop; `shortEdit.ts` is the short's cut list over the same shots.

## Rules

1. **The face is never shown.** At every age the main character is seen from behind, from above, in
   silhouette, as hands, or with the head out of frame. Every clip is checked once a second for a face
   turning into view. A clip that shows one is made again, or the shot plays its still keyframe with
   a slow push-in (`STILLS` in `src/story/anime/edit.ts`).
2. **Other people are turned away, far off or out of focus.** Left to itself the video model will turn
   a crowd round to run at the camera, so motion prompts say which way people walk.
3. **Nothing personal goes to the image and video models.** Prompts describe scenes in general words:
   "a desert city", "an island town on stilts", "a port city". No name, handle or place name.
4. **The models draw no writing and no logo.** Screens, notes, maps and money carry abstract marks. The
   Redfox mark and every word on screen are set in the edit, so the mark is the real one. Telling the
   image model "no text" is not enough: in this style it draws yen-style banknotes, printed sweet
   wrappers, a soup-and-chopsticks lunch and shop signs with written characters. Prompts for money,
   packaging, food and streets therefore say what to draw instead (blank coins and no banknotes, plain
   twisted wrappers, rice with a spoon and fork, plain shutters). This kind of thing cannot be seen on
   a contact sheet: look at one full-size frame of every shot that has paper, money, packaging or a
   street in it.
5. **The public-safe short** uses only shots that show no place that can be told apart, no family, no
   school by name, no notes and no handles, and its type is limited to "Z", the Redfox mark and name,
   and `redfoxdynamics.tech`. Check any shot added to it against the list in `SCRIPT.md`.

## What is still type

The original film let type carry a few lines, and so does this cut: the six opening numbers, the title
card, the mark from the dream (drawn in gold over the dream's sky, and again when "It's the logo" turns
it Redfox orange), "THE ARMY IS REAL.", the "Z", "IT WAS MINE." and the end card. Everything else is
footage with the word-by-word captions.

## Who is on screen

| | Seen as |
| --- | --- |
| The child, about nine | From behind: white school shirt, dark shorts, a blue backpack a little too big |
| The teenager, about sixteen | From behind or as hands: dark hoodie, the same backpack, patched |
| At nineteen | From behind or in silhouette: dark jacket, the backpack on one shoulder |
| The gold figure | "The best version of myself" from the dream: a figure of gold light with no features |
| Redfox | Five shots borrowed from "Fog of War" play under "So I'm building Redfox Dynamics..." |

Generating a child in a scene needs the video model's all-ages setting (`"personGeneration":
"allow_all"` in the spec). With the default, the model refuses the shot and nothing is charged.

## Making it again

```bash
node scripts/fog-gen.mjs frames --film=founder-story                    # keyframes (cached; only changes cost)
node scripts/fog-gen.mjs shots --film=founder-story --tier=final        # animate them
node scripts/fog-gen.mjs frames --film=founder-story --ratio=9x16       # vertical keyframes for the short
node scripts/fog-gen.mjs shots --film=founder-story --tier=final --ratio=9x16
node scripts/fog-gen.mjs ledger --film=founder-story                    # what has been spent
node scripts/fog-render.mjs --set=story                                 # render and master all four
```

Most shots are made on the everyday video model; the twelve marked `"hero"` in the spec use the better
one. After regenerating a shot, check its entry in `src/story/anime/edit.ts`: which take is used and
which stretch of the clip plays.
