import type { NextConfig } from 'next';

const webOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  async redirects() {
    return [
      {
        source: '/',
        destination: `${webOrigin}/admin`,
        permanent: false,
      },
      {
        source: '/:path*',
        destination: `${webOrigin}/admin/:path*`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
