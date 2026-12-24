import { fileURLToPath } from "node:url";
import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A stray pnpm lockfile in the home directory otherwise makes Next guess
  // the wrong workspace root.
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
  async redirects() {
    // The prototype's six destinations, mapped onto the three worlds.
    return [
      { source: "/product-design", destination: "/work", permanent: true },
      { source: "/worlds", destination: "/", permanent: true },
      { source: "/minimal", destination: "/", permanent: true },
      { source: "/starter-box", destination: "/games/starter-box", permanent: true },
      { source: "/music-lab", destination: "/music", permanent: true },
      { source: "/design-archive", destination: "/archive", permanent: true },
      { source: "/updates", destination: "/", permanent: true },
      // The log page was removed 24 Dec 2026.
      { source: "/log", destination: "/", permanent: true },
      // Renamed 27 Sep 2026.
      { source: "/work/newsday-special-projects", destination: "/work/newsday-interactives", permanent: true },
    ];
  },
};

export default nextConfig;
