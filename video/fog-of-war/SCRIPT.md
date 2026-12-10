# Fog of War

A film of about 80 seconds and four unit shorts. It tells what Redfox does as a war story: a
commander fights blind in fog, the Redfox company arrives, and four units do the four steps of the
product. The enemy is the fog (silence, blind sending). Prospects are never the enemy.

Picture: Veo on Vertex AI, animated from keyframes drawn with a Gemini image model
(`scripts/fog-gen.mjs`, `shots.spec.json`). Voice, sound effects and score: ElevenLabs
(`scripts/generate-story-audio.mjs --film=film`, `film.spec.json`). Edit: Remotion (`src/fog/`).

## Rules

- Grey world. Ember orange (`#E84C1E`) appears only when Redfox does: the flare, the scarf, the fox,
  the pins, the seal. Warm light arrives only at dawn.
- Every product claim below is backed by a line on the site. No performance numbers, no testimonials.
- Redfox is "a company you put under your command" and the end card says software. Nothing may read
  as an agency doing the work for you.
- No real armies, nations, flags or insignia. No blood, no weapons fired. No game's name, logo or
  interface.
- The model never draws the Redfox logo or any writing. The real mark and all text are added in the edit.
- No personal details about the founder.

## Cast

- **The Commander.** Leads the camp. She is the viewer: someone with a market to win and no way to
  see it.
- **The Redfox Captain and the fox.** The company that arrives. The fox goes first.
- **The fog.** The enemy. It swallows couriers and answers nothing.

## Narration and pictures

| Line | Narration | Picture | Backed by |
| --- | --- | --- | --- |
| b1 | Every market is a battlefield. And most of us fight it blind. | `tent`: the Commander over a blank map, night rain | |
| b2 | You send message after message into the fog. | `runner`: a courier runs into the fog wall and is swallowed | |
| b3 | Nothing comes back. You never learn if anyone was even there. | `wartable-fog`: courier tokens vanish under mist, seen from above | |
| b4 | The enemy was never the other side. It was the fog. | `lamp`: a signal lamp blinks into fog, no answer | |
| s1 | Then, a flare on the ridge. | `flare`: the first colour in the film | |
| s2 | Redfox. A company you put under your command. | `company`: scouts, the Captain, the fox, on the ridge | "Redfox is B2B outbound software" (`lib/site.ts`) |
| r1 | Recon goes first. It finds the real companies in your market, and the fog lifts. | `scouts`, `map-lift` | Find: "Searches the web for real companies that match your market" (`lib/content.ts`) |
| i1 | Intelligence reads every one of them. What they sell. Whether they fit. What to say first. | `intel` | Research: "reads each company's website, scores how well it fits your ideal customer, and drafts a first email" |
| d1 | Nothing moves without your order. | `order`: she reads the letter and seals it | "Human approval"; "nothing is sent until you approve it" |
| d2 | Then riders leave from your own gates. Ten a day at first. Never a flood. | `riders` | Send: "from your own inboxes"; "A new inbox starts at 10 emails a day ... No inbox goes above 50." |
| g1 | And when answers come back, the signal room sorts them, and hands you the ones that need you. | `signal-room` | Sort: "labels every reply"; "tells you which replies need a person" |
| w1 | The talking is still yours. It always was. | `dawn`: the valley lit, the fox beside her | "People close deals" (`app/about/page.tsx`) |
| w2 | Redfox. Find, research and email your next B2B customers. | End card: the mark, the tagline, `redfoxdynamics.tech`, "14 days free · No card" | `site.tagline`, `site.trialDays` |

## The four shorts

Recon (Find), Intel (Research), Dispatch (Send), Signals (Sort). Each is about 15 seconds, vertical:
a unit title card, that unit's shots, two or three lines of its own, the end card. Their narration is
in `units.spec.json`.
