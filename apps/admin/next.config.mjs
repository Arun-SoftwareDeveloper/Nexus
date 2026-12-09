/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@nexus/config',
    '@nexus/types',
    '@nexus/validators',
    '@nexus/auth-utils',
    '@nexus/cache',
    '@nexus/db',
    '@nexus/services',
  ],
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
