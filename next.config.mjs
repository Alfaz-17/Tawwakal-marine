/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  compress: true,
  // Remove X-Powered-By header — reduces attack surface & cleaner SEO
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      }
    ],
    minimumCacheTTL: 2592000, // 30 days cache for images (was 60s) — reduces server load & improves LCP
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // SEO headers — security + caching improves Google ranking signals
  async redirects() {
    return [
      {
        source: '/services',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/shop',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/shop/:path*',
        destination: '/products',
        permanent: true,
      },
      // Legacy category URLs removed during taxonomy consolidation -> 308 permanent redirects to stocked equivalents
      { source: '/products/oil-separators', destination: '/products/engine-room-controls', permanent: true },
      { source: '/products/pressure-gauges', destination: '/products/meters', permanent: true },
      { source: '/products/cooling-fans', destination: '/products/engine-room-controls', permanent: true },
      { source: '/products/pump-spares', destination: '/products/engine-room-controls', permanent: true },
      { source: '/products/bulbs-lamps', destination: '/products/indicators', permanent: true },
      { source: '/products/injectors', destination: '/products/engine-room-controls', permanent: true },
      { source: '/products/seals-gaskets', destination: '/products/engine-room-controls', permanent: true },
      { source: '/products/seal-repair-kits', destination: '/products/engine-room-controls', permanent: true },
      { source: '/products/fuses', destination: '/products/circuit-breakers', permanent: true },
      { source: '/products/rectifiers', destination: '/products/power-supplies', permanent: true },
      { source: '/products/heaters', destination: '/products/controllers', permanent: true },
      { source: '/products/marine-filters', destination: '/products/engine-room-controls', permanent: true },
      { source: '/products/navigation-radar', destination: '/products/bridge-navigation', permanent: true },
    ]
  },
  async headers() {
    const isStagingDeploy =
      process.env.VERCEL_ENV === 'preview' || process.env.DISABLE_INDEXING === 'true'
    return [
      {
        source: '/(.*)',
        headers: [
          ...(isStagingDeploy
            ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }]
            : []),
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/admin',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
        ],
      },
      {
        // Long cache for static assets — improves Core Web Vitals
        source: '/(.*)\\.(jpg|jpeg|png|webp|avif|svg|ico|gif)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Cache for fonts
        source: '/(.*)\\.(woff|woff2|ttf|otf)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
  webpack: (config, { isServer }) => {
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };
    
    // Client-side fallbacks for browser-only execution
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    return config;
  },
  turbopack: {},
  experimental: {
    cpus: 2,
    staticGenerationMaxConcurrency: 2,
    staticGenerationRetryCount: 2,
  },
}

export default nextConfig