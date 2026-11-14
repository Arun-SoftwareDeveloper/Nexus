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
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
