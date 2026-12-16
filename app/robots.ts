import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/products',
          '/product/',
          '/brands',
          '/brand/',
          '/about',
          '/contact',
          '/blog',
          '/api/feed/',
        ],
        disallow: [
          '/admin/',
          '/api/auth/',
          '/api/ai/',
          '/api/chat',
          '/api/orders',
          '/api/upload',
          '/api/seed',
          '/api/fix-db',
          '/api/migrate-slugs',
          '/api/indexnow',
          '/api/settings',
          '/checkout',
          '/account',
          '/cart',
          '/products?*q=*',
          '/*?q=*',
        ],
      },
      {
        userAgent: 'Googlebot-Image',
        allow: ['/', '/*.png$', '/*.jpg$', '/*.webp$', '/*.svg$'],
      },
    ],
    sitemap: [
      'https://tawwakalautomation.com/sitemap.xml',
      'https://tawwakalautomation.com/image-sitemap.xml',
    ],
    host: 'https://tawwakalautomation.com',
  }
}
