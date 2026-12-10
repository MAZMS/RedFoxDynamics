import type { CSSProperties } from "react";
import { modules } from "@/lib/content";
import { cropSources, Picture } from "./Picture";

// The home page's centrepiece: a stage that stays pinned while the four steps scroll past, and
// shows the part of the real product each step is about.
//
// - The pictures are crops of the two real screenshots (scripts/optimize-screenshots.mjs).
//   Nothing is drawn on them. Sort has no screenshot yet, so it shows the product's reply
//   labels as type.
// - components/Motion.tsx writes `data-step` on the wrapper as steps cross the middle of the
//   screen; app/globals.css (.story-*) shows the matching picture. Without the script the first
//   picture stays up and every step is still there to read.
// - On phones the stage pins under the header and the steps scroll beneath it; on wide screens
//   it pins beside them.

/** The labels Redfox gives replies, read from the Sort step's copy so they stay in one place. */
const replyLabels = modules[3].points[0]
  .replace(/^Labels:\s*/, "")
  .replace(/\.$/, "")
  .split(", ");

export function ProductStory() {
  return (
    <div data-story data-step="1" className="lg:grid lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
      <div className="story-stage lg:order-2">
        <div className="story-frame">
          <div className="story-shot" data-shot="1">
            <Picture
              sources={cropSources("find")}
              width={1280}
              height={800}
              alt="Redfox accounts list: companies found for a market, with industry and location"
            />
          </div>

          <div className="story-shot" data-shot="2">
            <Picture
              sources={cropSources("research")}
              width={1368}
              height={855}
              alt="Research card for one company: a summary of what it sells and the signals found on its website"
            />
            <div className="story-pip bottom-[6%]">
              <Picture sources={cropSources("fit")} width={869} height={270} alt="Fit score for the same company: 85" />
            </div>
          </div>

          <div className="story-shot" data-shot="3">
            <Picture
              sources={cropSources("send")}
              width={1312}
              height={820}
              alt="First email drafted for the company, marked as a draft that only sends after approval"
            />
            <div className="story-pip bottom-[7%]">
              <Picture
                sources={cropSources("approve")}
                width={705}
                height={113}
                alt="Buttons on the account: Approve for sending, Skip, Research again"
              />
            </div>
          </div>

          <div className="story-shot flex flex-col justify-center px-6 py-5 sm:px-10" data-shot="4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Reply labels</p>
            <ul className="mt-3 sm:mt-5">
              {replyLabels.map((label, i) => (
                <li
                  key={label}
                  className="story-label flex items-baseline gap-4 text-[19px] font-medium leading-[1.42] tracking-[-0.01em] text-fg sm:text-[26px] lg:text-[30px]"
                  style={{ "--ri": i } as CSSProperties}
                >
                  <span className="w-5 font-mono text-[10px] font-normal tracking-normal text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-4">
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {modules.map((m, i) => (
              <span key={m.step} className="story-tick" data-tick={i + 1} />
            ))}
          </div>
          <p className="shrink-0 font-mono text-[11px] text-muted">Real screenshots from the live app</p>
        </div>
      </div>

      <ol className="lg:order-1">
        {modules.map((m, i) => (
          <li key={m.step} data-story-step={i + 1} className="story-step flex flex-col justify-center py-10 lg:py-0">
            <p className="font-mono text-[12px] text-muted">
              {m.step} <span aria-hidden="true">/</span> {String(modules.length).padStart(2, "0")}
            </p>
            <h3 className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.035em] text-fg sm:text-[56px]">
              {m.name}
            </h3>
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
          </li>
        ))}
      </ol>
    </div>
  );
}
