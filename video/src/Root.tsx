import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { RedfoxLaunch } from "./Composition";
import { FogOfWar } from "./fog/Fog";
import { FogThumb } from "./fog/Thumb";
import { FPS as FOG_FPS, TOTAL_FRAMES as FOG_FRAMES } from "./fog/timeline";
import { FogUnitDispatch, FogUnitIntel, FogUnitRecon, FogUnitSignals, UNIT_FRAMES } from "./fog/Units";
import { FPS, TOTAL_FRAMES } from "./timeline";
import { SHORT_FRAMES, SHORT_SAFE_FRAMES, ZShort, ZShortSafe } from "./story/Short";
import { ZStory } from "./story/Story";
import { ZStoryAnime } from "./story/anime/Anime";
import { SHORT_SAFE_ANIME_FRAMES, ZShortSafeAnime } from "./story/anime/ShortAnime";
import { FPS as ANIME_FPS, STORY as ANIME } from "./story/anime/timeline";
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
    {/* The public-safe 60-second cut: no places, age, private notes, handles or client details */}
    <Composition id="ZShortSafe" component={ZShortSafe} durationInFrames={SHORT_SAFE_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ZShortSafeWide" component={ZShortSafe} durationInFrames={SHORT_SAFE_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* "The Wrong Map", anime cut: the same narration and score, with generated anime footage. 24fps. */}
    <Composition id="ZStoryAnime" component={ZStoryAnime} durationInFrames={ANIME.total} fps={ANIME_FPS} width={1920} height={1080} />
    <Composition id="ZStoryAnimeVertical" component={ZStoryAnime} durationInFrames={ANIME.total} fps={ANIME_FPS} width={1080} height={1920} />
    {/* Its public-safe 55-second short, the one made for posting */}
    <Composition id="ZShortSafeAnime" component={ZShortSafeAnime} durationInFrames={SHORT_SAFE_ANIME_FRAMES} fps={ANIME_FPS} width={1080} height={1920} />
    <Composition id="ZShortSafeAnimeWide" component={ZShortSafeAnime} durationInFrames={SHORT_SAFE_ANIME_FRAMES} fps={ANIME_FPS} width={1920} height={1080} />
    {/* "Fog of War": what Redfox does as a war story. 24fps to match its generated clips. */}
    <Composition id="FogOfWar" component={FogOfWar} durationInFrames={FOG_FRAMES} fps={FOG_FPS} width={1920} height={1080} />
    <Composition id="FogOfWarVertical" component={FogOfWar} durationInFrames={FOG_FRAMES} fps={FOG_FPS} width={1080} height={1920} />
    {/* The four unit shorts: one step of the product each, about 15 seconds, vertical */}
    <Composition id="FogUnitRecon" component={FogUnitRecon} durationInFrames={UNIT_FRAMES.recon} fps={FOG_FPS} width={1080} height={1920} />
    <Composition id="FogUnitIntel" component={FogUnitIntel} durationInFrames={UNIT_FRAMES.intel} fps={FOG_FPS} width={1080} height={1920} />
    <Composition id="FogUnitDispatch" component={FogUnitDispatch} durationInFrames={UNIT_FRAMES.dispatch} fps={FOG_FPS} width={1080} height={1920} />
    <Composition id="FogUnitSignals" component={FogUnitSignals} durationInFrames={UNIT_FRAMES.signals} fps={FOG_FPS} width={1080} height={1920} />
    {/* The YouTube thumbnail (a still) */}
    <Composition id="FogThumb" component={FogThumb} durationInFrames={1} fps={FOG_FPS} width={1280} height={720} />
  </>
);
