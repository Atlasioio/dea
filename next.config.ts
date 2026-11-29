import type { NextConfig } from "next";

// Set PRELAUNCH=true (e.g. in Vercel) to send the home page to the
// "launching soon" waitlist. The shop pages stay reachable by URL for previews.
const prelaunch = process.env.PRELAUNCH === "true";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return prelaunch ? [{ source: "/", destination: "/soon", permanent: false }] : [];
  },
};

export default nextConfig;
