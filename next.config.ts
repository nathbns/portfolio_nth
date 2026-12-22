import type { NextConfig } from "next";
import { execSync } from "node:child_process";

// The commit this build was made from, stamped into the footer.
function commit() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  if (sha) return sha.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "dev";
  }
}

const nextConfig: NextConfig = {
  env: {
    BUILD_SHA: commit(),
    BUILD_DATE: new Date().toISOString().slice(0, 10),
  },
  // public/2A holds large static files (videos): never bundle them into functions.
  outputFileTracingExcludes: {
    "*": ["public/2A/**", "public/eyetooth/**"],
  },
  // Eyetooth's home page: plain files made by site/scripts/export.mjs of github.com/nathbns/eyetooth-app.
  async rewrites() {
    return [{ source: "/eyetooth", destination: "/eyetooth/index.html" }];
  },
  async headers() {
    return [
      {
        source: "/eyetooth/build/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
        pathname: '/gh/devicons/**',
      },
    ],
  },
};

export default nextConfig;
