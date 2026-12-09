import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Rendered once at build time into a static PNG.
export const dynamic = "force-static";
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#050505",
          padding: "72px 80px",
          color: "#F5F5F5",
          border: "1px solid #1F1F1F",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="40" height="45" viewBox="0 0 68 76" fill="none">
            <path d="M4 4L34 26.5L64 4L34 70Z" stroke="#E84C1E" strokeWidth="6" strokeLinejoin="miter" />
          </svg>
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 5, fontWeight: 600 }}>
            <span>REDFOX</span>
            <span style={{ color: "#8A8A8A", marginLeft: 10 }}>DYNAMICS</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 20, color: "#8A8A8A", letterSpacing: 3 }}>
            MVP LIVE · BUILT ON GEMINI AND GOOGLE CLOUD
          </div>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 600, lineHeight: 1.08, marginTop: 22, letterSpacing: -2 }}>
            {site.tagline}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#8A8A8A" }}>
          <span>{site.domain}</span>
          <span>Cloud Run · Gemini on Vertex AI · PostgreSQL</span>
        </div>
      </div>
    ),
    size,
  );
}
