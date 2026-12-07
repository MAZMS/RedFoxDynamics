import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { RedfoxLaunch } from "./Composition";
import { FPS, TOTAL_FRAMES } from "./timeline";
import { SHORT_FRAMES, ZShort } from "./story/Short";
import { ZStory } from "./story/Story";
import { TOTAL_FRAMES as STORY_FRAMES } from "./story/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    {/* 16:9 flagship cut */}
    <Composition id="RedfoxLaunch" component={RedfoxLaunch} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* 9:16 cut for Reels / Shorts / TikTok, same scenes with vertical layouts */}
    <Composition id="RedfoxVertical" component={RedfoxLaunch} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* "The Wrong Map": Z's origin story, 16:9 and 9:16 */}
    <Composition id="ZStory" component={ZStory} durationInFrames={STORY_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="ZStoryVertical" component={ZStory} durationInFrames={STORY_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* The 60-second cut: an edit of the main film to its own narration */}
    <Composition id="ZShort" component={ZShort} durationInFrames={SHORT_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ZShortWide" component={ZShort} durationInFrames={SHORT_FRAMES} fps={FPS} width={1920} height={1080} />
  </>
);
