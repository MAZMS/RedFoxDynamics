import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C } from "./theme";
import { SANS } from "./fonts";
import { SCENES } from "./timeline";
import { AudioLayer } from "./AudioLayer";
import { Scene01_Noise } from "./scenes/Scene01_Noise";
import { Scene02_Reveal } from "./scenes/Scene02_Reveal";
import { Scene03_Recon } from "./scenes/Scene03_Recon";
import { Scene04_Enrich } from "./scenes/Scene04_Enrich";
import { Scene05_Execute } from "./scenes/Scene05_Execute";
import { Scene06_Handoff } from "./scenes/Scene06_Handoff";
import { Scene07_Vision } from "./scenes/Scene07_Vision";
import { Scene08_Outro } from "./scenes/Scene08_Outro";

const ORDER = [
  ["01 Noise", SCENES.noise, Scene01_Noise],
  ["02 Reveal", SCENES.reveal, Scene02_Reveal],
  ["03 Recon", SCENES.recon, Scene03_Recon],
  ["04 Enrich", SCENES.enrich, Scene04_Enrich],
  ["05 Execute", SCENES.execute, Scene05_Execute],
  ["06 Handoff", SCENES.handoff, Scene06_Handoff],
  ["07 Vision", SCENES.vision, Scene07_Vision],
  ["08 Outro", SCENES.outro, Scene08_Outro],
] as const;

/**
 * The full 75s film. Hard cuts between scenes (no transitions), per the brief.
 * Rendered at 1920x1080 (RedfoxLaunch) and 1080x1920 (RedfoxVertical); scenes adapt via useLayout().
 */
export const RedfoxLaunch: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: SANS, color: C.fg }}>
    {ORDER.map(([name, s, Scene]) => (
      <Sequence key={name} name={name} from={s.from} durationInFrames={s.duration} premountFor={30}>
        <Scene />
      </Sequence>
    ))}
    <AudioLayer />
  </AbsoluteFill>
);
