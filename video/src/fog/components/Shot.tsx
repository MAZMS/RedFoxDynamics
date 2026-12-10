import React from "react";
import { Video } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { MONO } from "../../fonts";
import { C } from "../../theme";
import { useLayout } from "../../components/layout";
import { type Cut, clipFor } from "../edit";
import { FPS } from "../timeline";

/**
 * One generated clip, full frame. The clips are animated illustrations, not footage of real events.
 * In a vertical film a wide clip is cropped around the shot's focus point.
 */
export const Shot: React.FC<{ cut: Cut }> = ({ cut }) => {
  const { vertical, width, height } = useLayout();
  const clip = clipFor(cut.shot, vertical);
  if (!clip) {
    // Not generated yet: say which shot belongs here rather than showing black.
    return (
      <AbsoluteFill style={{ background: C.surface, alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 28, letterSpacing: "0.2em", color: C.muted }}>
        {cut.shot.toUpperCase()}
      </AbsoluteFill>
    );
  }
  const crop = vertical && !clip.native;
  const w = crop ? Math.ceil((height * 16) / 9) : width;
  const left = crop ? -(w - width) * clip.focusX : 0;
  // A vertical clip is its own take, with its own timing.
  const play = vertical && clip.native ? cut.tall : cut;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", top: 0, left, width: w, height }}>
        <Video
          src={staticFile(clip.src)}
          muted
          trimBefore={Math.round(play.start * FPS)}
          playbackRate={play.rate}
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </AbsoluteFill>
  );
};
