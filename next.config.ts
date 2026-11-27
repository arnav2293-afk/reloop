import type { NextConfig } from "next";

// The landing page is a static page built with the design kit in public/landing.
// It is served at "/" and its relative asset paths (assets/..., favicon.svg, share.jpg)
// resolve from the site root, so those are rewritten into public/landing as well.
const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/landing/index.html" },
        { source: "/assets/:path*", destination: "/landing/assets/:path*" },
        { source: "/favicon.svg", destination: "/landing/favicon.svg" },
        { source: "/share.jpg", destination: "/landing/share.jpg" },
      ],
    };
  },
};

export default nextConfig;
