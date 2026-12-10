import React from "react";
import { Video } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { MONO } from "../fonts";
import { C } from "../theme";
import { useLayout } from "../components/layout";
import type { Clip, Cut, Zoom } from "./edit";

const zoomStyle = (zoom: Zoom | undefined): React.CSSProperties => (!zoom ? {} : typeof zoom === "number" ? { transform: `scale(${zoom})` } : { transform: `scale(${zoom.scale})`, transformOrigin: zoom.origin });

/**
 * One generated shot, full frame. The clips are animated illustrations, not footage of real events.
 * In a vertical film a wide clip is cropped around the shot's focus point. A shot with no usable clip
 * is shown as its keyframe with a slow push-in, so the film never has a hole.
 */
export const ShotPlayer: React.FC<{ cut: Cut; clipFor: (shot: string, vertical: boolean) => Clip | null; fps: number }> = ({ cut, clipFor, fps }) => {
  const frame = useCurrentFrame();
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
  const fill = { width: "100%", height: "100%" } as const;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", top: 0, left, width: w, height, ...zoomStyle(clip.zoom) }}>
        {clip.still ? (
          <Img src={staticFile(clip.src)} style={{ ...fill, objectFit: "cover", transform: `scale(${1 + (0.07 * frame) / Math.max(1, cut.to - cut.from)})`, transformOrigin: `${clip.focusX * 100}% 45%` }} />
        ) : (
          <Video src={staticFile(clip.src)} muted trimBefore={Math.round(play.start * fps)} playbackRate={play.rate} objectFit="cover" style={fill} />
        )}
      </div>
    </AbsoluteFill>
  );
};
