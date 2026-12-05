import { useVideoConfig } from "remotion";

/** One codebase, two aspect ratios. Scenes branch on `vertical` for stacking and type scale. */
export function useLayout() {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  return {
    vertical,
    width,
    height,
    padX: vertical ? 72 : 120,
    // Reels/Shorts UI covers the top ~200px and bottom ~380px; captions sit just above that.
    safeTop: vertical ? 210 : 96,
    safeBottom: vertical ? 500 : 150,
  };
}
