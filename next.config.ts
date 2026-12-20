import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Pages here are per-user and read the database on every request, so the
  // classic dynamic model is used instead of Cache Components.
  serverExternalPackages: ['@electric-sql/pglite'],
  // the preview database (see src/lib/preview.ts) and the engine files it needs on serverless hosts
  outputFileTracingIncludes: { '/**': ['./.preview/**', './node_modules/@electric-sql/pglite/dist/*.{js,cjs,wasm,data}'] },
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    return [
      { source: '/portal', destination: '/account', permanent: true },
      { source: '/portal/sign-in', destination: '/account/login', permanent: true },
      { source: '/portal/sign-up', destination: '/account/register', permanent: true },
      { source: '/portal/:path*', destination: '/account', permanent: true },
    ];
  },
  experimental: { serverActions: { bodySizeLimit: '45mb' } },
  turbopack: {
    root: import.meta.dirname,
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
