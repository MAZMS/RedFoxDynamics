import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { C } from "./theme";
import { SANS } from "./fonts";
import { SCENES } from "./timeline";
import { FLASHES, SHAKES } from "./cues";
import { AudioLayer } from "./AudioLayer";
import { HUD } from "./components/HUD";
import { Captions } from "./components/Captions";
import { Flashes, shakeAt } from "./components/fx";
import { Scene01_Attack } from "./scenes/Scene01_Attack";
import { Scene02_Reveal } from "./scenes/Scene02_Reveal";
import { Scene03_Recon } from "./scenes/Scene03_Recon";
import { Scene04_Enrich } from "./scenes/Scene04_Enrich";
import { Scene05_Execute } from "./scenes/Scene05_Execute";
import { Scene06_Handoff } from "./scenes/Scene06_Handoff";
import { Scene07_Vision } from "./scenes/Scene07_Vision";
import { Scene08_Outro } from "./scenes/Scene08_Outro";

const ORDER = [
  ["01 Attack + thesis", SCENES.attack, Scene01_Attack],
  ["02 Reveal", SCENES.reveal, Scene02_Reveal],
  ["03 Recon", SCENES.recon, Scene03_Recon],
  ["04 Enrich", SCENES.enrich, Scene04_Enrich],
  ["05 Execute", SCENES.execute, Scene05_Execute],
  ["06 Reply line", SCENES.handoff, Scene06_Handoff],
  ["07 Debrief", SCENES.vision, Scene07_Vision],
  ["08 Outro", SCENES.outro, Scene08_Outro],
] as const;

/**
 * "Operation: First Reply" — the 75s film. Scenes sit inside a camera layer that shakes on impacts;
 * the HUD, captions and flashes sit above it. Rendered at 1920x1080 (RedfoxLaunch) and 1080x1920
 * (RedfoxVertical); scenes adapt via useLayout().
 */
export const RedfoxLaunch: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = shakeAt(frame, SHAKES);
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: SANS, color: C.fg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg) scale(${1 + (shake.x || shake.y ? 0.02 : 0)})` }}>
        {ORDER.map(([name, s, Scene]) => (
          <Sequence key={name} name={name} from={s.from} durationInFrames={s.duration} premountFor={30}>
            <Scene />
          </Sequence>
        ))}
      </AbsoluteFill>
      <HUD />
      <Captions />
      <Flashes hits={FLASHES} />
      <AudioLayer />
    </AbsoluteFill>
  );
};
