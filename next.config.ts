import type { NextConfig } from "next";

// GitHub Pages serves this project at https://<user>.github.io/elmtree/,
// so all asset/page URLs need that "/elmtree" prefix baked in at build time.
const repoName = "elmtree";
const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: isGithubPages ? `/${repoName}` : "",
  assetPrefix: isGithubPages ? `/${repoName}/` : "",
};

export default nextConfig;
