import type { NextConfig } from 'next';

// Keep the standalone build available for server-side intake.
// The corporate preview uses an explicitly requested static export.
const repoBase = process.env.NEXT_PUBLIC_BASE_PATH ?? '/technical';
const nextConfig: NextConfig = {
  output: process.env.TALUNZA_STATIC_PREVIEW === '1' ? 'export' : 'standalone',
  trailingSlash: true,
  basePath: repoBase,
  images: { unoptimized: true },
};
export default nextConfig;
