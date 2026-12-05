import { ImageResponse } from "next/og";

// Home-screen icon for iOS. Rendered once at build time.
export const dynamic = "force-static";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050505",
        }}
      >
        <svg width="92" height="103" viewBox="0 0 68 76" fill="none">
          <path d="M4 4L34 26.5L64 4L34 70Z" stroke="#E84C1E" strokeWidth="5.5" strokeLinejoin="miter" />
        </svg>
      </div>
    ),
    size,
  );
}
