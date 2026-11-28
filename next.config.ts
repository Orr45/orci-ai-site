import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // עיר המצביעים: a standalone static app in public/ir (full-screen, outside the site layout)
  // קישור קצר לביו באינסטגרם: נכנסים ישר לעיר, והמדידה יודעת שהגיעו מהביו
  async redirects() {
    return [
      { source: "/city", destination: "/ir?src=bio", permanent: false },
      // the Roadster game: short link for the bio / ManyChat DM (?src=dm is kept)
      { source: "/roadster", destination: "/ir/roadster", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/ir", destination: "/ir/index.html" },
      { source: "/ir/roadster", destination: "/ir/roadster/index.html" },
      // שוד הסופגניות: the Hanukkah game behind the GTA-style reel (CTA "סופגניה"); short link /sufganiyot
      { source: "/sufganiyot", destination: "/play/sufganiyot/index.html" },
      { source: "/play/sufganiyot", destination: "/play/sufganiyot/index.html" },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "drive.google.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
