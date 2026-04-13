const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
const isStaticDemoExport = process.env.DEMO_STATIC_EXPORT === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isStaticDemoExport
    ? {
        output: 'export',
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  ...(!isStaticDemoExport
    ? {
        async rewrites() {
          if (isDemoMode) {
            return [];
          }
          return [
            {
              source: '/api/:path*',
              destination: 'http://localhost:4000/api/:path*',
            },
          ];
        },
      }
    : {}),
};

module.exports = nextConfig;
