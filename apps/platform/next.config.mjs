import { existsSync } from 'node:fs';

const API_URL = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

// A production build writes the demo shops to public/demos (scripts/build-demos.mjs); development asks the API.
const STATIC_DEMOS = process.env.NODE_ENV === 'production' && existsSync(new URL('./public/demos', import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Same-origin API access: the httpOnly refresh cookie then belongs to the dashboard origin and no CORS is needed.
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_URL}/api/:path*` },
      // The demo shops on the public website: files that exist are served first, so this finds each page's index.html.
      { source: '/demos/:path*', destination: STATIC_DEMOS ? '/demos/:path*/index.html' : `${API_URL}/api/demos/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
      // The public website shows the demo shops in frames of its own.
      { source: '/demos/:path*', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'X-Robots-Tag', value: 'noindex' }] },
    ];
  },
};
export default nextConfig;
