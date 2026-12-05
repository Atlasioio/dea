import type { NextConfig } from "next";

// Set PRELAUNCH=true (e.g. in Vercel) to send the home page to the
// "launching soon" waitlist. The shop pages stay reachable by URL for previews.
const prelaunch = process.env.PRELAUNCH === "true";

// Set COMING_SOON=true (e.g. in Vercel) to show only the full-screen "coming soon" experience.
// Every page goes there, apart from the files it needs. To look at the real site while it is on,
// open /preview once in your browser (and /preview?off to see it as visitors do again).
const comingSoon = process.env.COMING_SOON === "true";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      // Old links from before "guardians" became "emblems".
      { source: "/guardians/:slug", destination: "/emblems/:slug", permanent: true },
      // The Origins page became the shop's Rings tab.
      { source: "/origins", destination: "/shop", permanent: true },
      ...(prelaunch ? [{ source: "/", destination: "/soon", permanent: false }] : []),
      ...(comingSoon
        ? [
            {
              source: "/((?!coming-soon|preview|_next|api|sea/|images/|favicon).*)",
              missing: [{ type: "cookie" as const, key: "dea-preview" }],
              destination: "/coming-soon",
              permanent: false,
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
