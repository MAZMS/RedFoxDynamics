import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { RedfoxLaunch } from "./Composition";
import { FPS, TOTAL_FRAMES } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <>
    {/* 16:9 flagship cut */}
    <Composition id="RedfoxLaunch" component={RedfoxLaunch} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* 9:16 cut for Reels / Shorts / TikTok, same scenes with vertical layouts */}
    <Composition id="RedfoxVertical" component={RedfoxLaunch} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
  </>
);
