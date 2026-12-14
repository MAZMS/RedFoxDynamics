import { hqSteps, type Step } from "@/lib/content";
import { site } from "@/lib/site";
import { cropSources, Picture } from "./Picture";

// The home page's centrepiece: a stage that stays pinned while the four steps of HQ scroll past
// (Talk, Hire, Work, Report), and shows the part of the real product each step is about.
//
// - The pictures are crops of the real HQ screenshots (scripts/optimize-screenshots.mjs). Nothing
//   is drawn on them. They show only once `site.screenshots.story` is true (lib/site.ts); until
//   then the four steps are laid out two by two, with no stage and no empty frame.
// - components/Motion.tsx writes `data-step` on the wrapper as steps cross the middle of the
//   screen; app/globals.css (.story-*) shows the matching picture. Without the script the first
//   picture stays up and every step is still there to read.
// - On phones the stage pins under the header and the steps scroll beneath it; on wide screens
//   it pins beside them.

/**
 * The close-up for each step, in step order. Sizes are the crop boxes in scripts/optimize-screenshots.mjs.
 * `anchor` is the side of the picture that must stay in view where the frame is narrower than the
 * picture (phones): the chat sits on the right of its crops, the rooms in the middle of theirs.
 */
const shots = [
  {
    name: "talk",
    width: 1280,
    height: 800,
    anchor: "right",
    alt: "The chat with Sam, the assistant, inside Redfox HQ: the boss asks for a short team update and her answer begins",
  },
  {
    name: "hire",
    width: 1280,
    height: 800,
    anchor: "center",
    alt: "The USA room inside Redfox HQ: four agents at their desks, each with a name and a job title",
  },
  {
    name: "work",
    width: 1280,
    height: 800,
    anchor: "center",
    alt: "The Canada and UK rooms inside Redfox HQ, with four agents at their desks in each",
  },
  {
    name: "report",
    width: 1280,
    height: 800,
    anchor: "right",
    alt: "The end of Sam's update in the chat: who is on the team, then two numbered decisions for the boss",
  },
] as const;

function StepText({ m, total }: { m: Step; total: number }) {
  return (
    <>
      <p className="font-mono text-[12px] text-muted">
        {m.step} <span aria-hidden="true">/</span> {String(total).padStart(2, "0")}
      </p>
      <h3 className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.035em] text-fg sm:text-[56px]">{m.name}</h3>
      <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.14em] text-muted">{m.title}</p>
      <p className="mt-5 max-w-md text-[16px] leading-7 text-fg/90 sm:text-[17px] sm:leading-8">{m.short}</p>
      <ul className="mt-5 max-w-md space-y-2">
        {m.points.map((p) => (
          <li key={p} className="flex gap-3 text-[14px] leading-6 text-muted sm:text-[15px] sm:leading-7">
            <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-line-strong sm:mt-[13px]" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function ProductStory() {
  // No pictures yet: the same four steps, two by two, each revealed as it scrolls in.
  if (!site.screenshots.story) {
    return (
      <ol className="grid gap-x-16 gap-y-16 lg:grid-cols-2">
        {hqSteps.map((m) => (
          <li key={m.step} data-reveal="up">
            <StepText m={m} total={hqSteps.length} />
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div data-story data-step="1" className="lg:grid lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
      <div className="story-stage lg:order-2">
        <div className="story-frame">
          {shots.map((s, i) => (
            <div key={s.name} className="story-shot" data-shot={i + 1} data-anchor={s.anchor}>
              <Picture sources={cropSources(s.name)} width={s.width} height={s.height} alt={s.alt} />
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-4">
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {hqSteps.map((m, i) => (
              <span key={m.step} className="story-tick" data-tick={i + 1} />
            ))}
          </div>
          <p className="shrink-0 font-mono text-[11px] text-muted">Real screenshots from the live app</p>
        </div>
      </div>

      <ol className="lg:order-1">
        {hqSteps.map((m, i) => (
          <li key={m.step} data-story-step={i + 1} className="story-step flex flex-col justify-center py-10 lg:py-0">
            <StepText m={m} total={hqSteps.length} />
          </li>
        ))}
      </ol>
    </div>
  );
}
