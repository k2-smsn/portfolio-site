import type { NextConfig } from "next";

// The site is exported as plain static files into `out/`, which are served from S3 behind CloudFront.
// Image optimisation needs a server, so it is turned off.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
