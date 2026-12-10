import React from "react";
import { ShotPlayer } from "../../shots/ShotPlayer";
import { type Cut, clipFor } from "../edit";
import { FPS } from "../timeline";

/** One of this film's generated shots, full frame (see src/shots/ShotPlayer.tsx). */
export const Shot: React.FC<{ cut: Cut }> = ({ cut }) => <ShotPlayer cut={cut} clipFor={clipFor} fps={FPS} />;
