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
    "*": ["public/2A/**"],
  },
  // hemopty.nathanbensoussan.me shows the static page kept in public/hemopty.
  async rewrites() {
    const has = [{ type: "host" as const, value: "hemopty.nathanbensoussan.me" }];
    return {
      beforeFiles: [
        { source: "/", has, destination: "/hemopty/index.html" },
        { source: "/:path((?!hemopty/).+)", has, destination: "/hemopty/:path" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  // The install script opens as text in a browser, so that it can be read before it is run.
  async headers() {
    return ["/install", "/hemopty/install"].map((source) => ({
      source,
      headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
    }));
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
