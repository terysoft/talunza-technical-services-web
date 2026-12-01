import type { NextConfig } from 'next';

// Dynamic development candidate only. Existing static release branch is retained.
// Never send this output to the GitHub Pages out/ deployment workflow.
const repoBase = process.env.NEXT_PUBLIC_BASE_PATH ?? '/technical';
const nextConfig: NextConfig = {
  output: 'standalone',
  trailingSlash: true,
  basePath: repoBase,
  images: { unoptimized: true },
};
export default nextConfig;
