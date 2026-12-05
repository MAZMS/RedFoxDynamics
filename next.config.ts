import type { NextConfig } from "next";

// Static export: `next build` writes plain HTML/CSS/JS to ./out, which nginx serves on Cloud Run.
// cacheComponents / partialPrefetching are left off on purpose: they are not supported with
// `output: "export"` (see node_modules/next/dist/docs/app/guides/static-exports.md).
const nextConfig: NextConfig = {
  output: "export",
  // /pricing -> /pricing/index.html, so nginx can serve every route as a real file.
  trailingSlash: true,
  // No image optimization server in a static export; screenshots are served as-is.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
