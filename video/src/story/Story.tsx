import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";
import { Flashes, shakeAt } from "../components/fx";
import { Chrome } from "./components/Chrome";
import { StoryCaptions } from "./components/StoryCaptions";
import { FLASHES, SHAKES, StoryAudio } from "./StoryAudio";
import { S0_Dream } from "./scenes/S0_Dream";
import { S1_Kid } from "./scenes/S1_Kid";
import { S2_Peso } from "./scenes/S2_Peso";
import { S3_Lockdown } from "./scenes/S3_Lockdown";
import { S4_Allowance } from "./scenes/S4_Allowance";
import { S5_Turn } from "./scenes/S5_Turn";
import { S6_Army } from "./scenes/S6_Army";
import { S7_Close } from "./scenes/S7_Close";
import { S } from "./theme";
import { SCENES, type SceneId } from "./timeline";

const ORDER: [string, SceneId, React.FC][] = [
  ["00 The dream + title", "dream", S0_Dream],
  ["01 The new kid", "kid", S1_Kid],
  ["02 The first peso", "peso", S2_Peso],
  ["03 Lockdown", "lockdown", S3_Lockdown],
  ["04 Lunch money", "allowance", S4_Allowance],
  ["05 The turn", "turn", S5_Turn],
  ["06 The army", "army", S6_Army],
  ["07 Z", "close", S7_Close],
];

/**
 * "The Wrong Map" — Z's origin story. Narrated in Z's own (cloned) voice; the timeline is derived from
 * the narration (see timeline.ts). Rendered at 1920x1080 (ZStory) and 1080x1920 (ZStoryVertical).
 */
export const ZStory: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = shakeAt(frame, SHAKES);
  return (
    <AbsoluteFill style={{ background: S.bg, fontFamily: SANS, color: S.fg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg)` }}>
        {ORDER.map(([name, id, Scene]) => (
          <Sequence key={id} name={name} from={SCENES[id].from} durationInFrames={SCENES[id].duration} premountFor={30}>
            <Scene />
          </Sequence>
        ))}
      </AbsoluteFill>
      <Chrome />
      <StoryCaptions />
      <Flashes hits={FLASHES} />
      <StoryAudio />
    </AbsoluteFill>
  );
};
