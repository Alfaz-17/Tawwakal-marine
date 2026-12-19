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
        source: '/product/lenzee82ev75_14c040',
        destination: '/product/lenze-e82ev751-4c040-drive',
        permanent: true,
      },
      {
        source: '/product/messungms60tpe',
        destination: '/product/messung-ms-60t-pe-smart-touch-hmi',
        permanent: true,
      },
      {
        source: '/product/messung-ms100tpe-smart-touch-hmi',
        destination: '/product/messung-ms-100t-pe-smart-touch-hmi',
        permanent: true,
      },
      {
        source: '/product/schneiderlogiccontroller',
        destination: '/product/schneider-tm251mese-modicon-m251-logic-controller',
        permanent: true,
      },
      {
        source: '/product/siemenssimaticdp',
        destination: '/product/siemens-6es7-972-0aa01-0xa0-profibus-repeater',
        permanent: true,
      },
      {
        source: '/product/schneidermotorcontroller',
        destination: '/product/schneider-ltmr08pfm-tesys-t-motor-controller',
        permanent: true,
      },
      {
        source: '/product/allenbradleysoftstarter',
        destination: '/product/allen-bradley-150-c3nbd-smc-3-soft-starter',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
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