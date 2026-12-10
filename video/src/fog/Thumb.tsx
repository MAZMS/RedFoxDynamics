import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { MONO, SANS } from "../fonts";
import { C } from "../theme";
import { FoxMark } from "../components/FoxMark";

/**
 * The YouTube thumbnail, 1280x720: the company on the ridge, the film's name, the mark.
 * Render with `npm run fog:thumb`. The picture is a generated keyframe (scripts/fog-gen.mjs).
 */
export const FogThumb: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: SANS, color: C.fg }}>
    {/* Enlarged from the left edge, so the Captain and the fox sit clear of the name. */}
    <Img src={staticFile("fog/frames/company-16x9.png")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.2)", transformOrigin: "0% 85%" }} />
    {/* A scrim on the left so the name reads at phone size. */}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,5,5,0.94) 0%, rgba(5,5,5,0.78) 30%, rgba(5,5,5,0) 62%)" }} />
    <div style={{ position: "absolute", left: 64, top: 56, display: "flex", alignItems: "center", gap: 18 }}>
      <FoxMark height={44} strokeWidth={6} />
      <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.26em" }}>REDFOX DYNAMICS</span>
    </div>
    <div style={{ position: "absolute", left: 60, bottom: 60 }}>
      <div style={{ fontWeight: 800, fontSize: 168, lineHeight: 0.9, letterSpacing: "-0.045em" }}>
        FOG
        <br />
        OF WAR
      </div>
      <div style={{ marginTop: 26, fontFamily: MONO, fontSize: 24, letterSpacing: "0.16em", color: C.muted }}>FIND · RESEARCH · EMAIL</div>
    </div>
  </AbsoluteFill>
);
