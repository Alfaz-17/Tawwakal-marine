import { MetadataRoute } from 'next'
import connectToDatabase from '@/lib/db'
import { Product, Category, Brand, Blog } from '@/lib/models'
import { SITE_CONTENT_UPDATED_ISO, STOREFRONT_PRODUCT_FILTER, getProductCanonicalUrl, isProductIndexable } from '@/lib/seo/product-seo'
import { getProductGalleryImages } from '@/lib/product-image'
import { isDisallowedOtherLabel } from '@/lib/catalog/taxonomy'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://tawwakalautomation.com'
  const staticLastModified = new Date(`${SITE_CONTENT_UPDATED_ISO}T00:00:00.000Z`)
  
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: staticLastModified, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/products`, lastModified: staticLastModified, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/brands`, lastModified: staticLastModified, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: staticLastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: staticLastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: staticLastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/privacy`, lastModified: staticLastModified, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: staticLastModified, changeFrequency: 'yearly', priority: 0.5 },
  ]

  try {
    await connectToDatabase()

    const [products, categories, brands, blogs] = await Promise.all([
      Product.find(STOREFRONT_PRODUCT_FILTER)
        .select('slug _id title partNumber modelNumber sku description specifications status noindex canonicalOverride category brand brandName image images updatedAt')
        .lean(),
      Category.find({}).select('slug _id updatedAt').lean(),
      Brand.find({}).select('name _id updatedAt').lean(),
      Blog.find({}).select('slug _id date updatedAt').lean(),
    ])

    const indexableProducts = Array.isArray(products)
      ? products.filter((p: any) => isProductIndexable(p) && typeof p?.slug === 'string' && p.slug.trim())
      : []

    const activeBrandIds = new Set<string>()
    const activeBrandNames = new Set<string>()
    const activeCategoryIds = new Set<string>()

    for (const p of indexableProducts as any[]) {
      if (p.category) activeCategoryIds.add(String(p.category))
      if (p.brand) activeBrandIds.add(String(p.brand))
      if (p.brandName && String(p.brandName).trim()) {
        activeBrandNames.add(String(p.brandName).trim().toLowerCase())
      }
    }

    const seenUrls = new Set<string>()

    const productRoutes: MetadataRoute.Sitemap = indexableProducts
      .map((p: any) => {
        const productImages = getProductGalleryImages(p).map((img) =>
          img.startsWith('http') ? img : `${baseUrl}${img}`
        )
        const canonical = getProductCanonicalUrl(p, p.slug || String(p._id))
        const safeUrl = canonical.startsWith(`${baseUrl}/product/`)
          ? canonical
          : `${baseUrl}/product/${p.slug}`
        return {
          url: safeUrl,
          lastModified: new Date(p.updatedAt || new Date()),
          changeFrequency: 'weekly' as const,
          priority: 1.0,
          ...(productImages.length > 0 ? { images: productImages } : {}),
        }
      })
      .filter((entry) => {
        if (seenUrls.has(entry.url)) return false
        seenUrls.add(entry.url)
        return true
      })

    const categoryRoutes: MetadataRoute.Sitemap = Array.isArray(categories)
      ? categories
          .filter(
            (c: any) =>
              typeof c?.slug === 'string' &&
              c.slug.trim() &&
              !isDisallowedOtherLabel(c?.slug) &&
              !isDisallowedOtherLabel(c?.name) &&
              (activeCategoryIds.size === 0 || activeCategoryIds.has(String(c._id)))
          )
          .map((c: any) => ({
            url: `${baseUrl}/products/${c.slug}`,
            lastModified: new Date(c.updatedAt || staticLastModified),
            changeFrequency: 'weekly' as const,
            priority: 1.0,
          }))
      : []

    const brandRoutes: MetadataRoute.Sitemap = Array.isArray(brands)
      ? brands
          .filter((b: any) => {
            const bLower = String(b.name || '').trim().toLowerCase()
            if (!bLower) return false
            if (activeBrandIds.has(String(b._id)) || activeBrandNames.has(bLower)) return true
            for (const prodBrandName of activeBrandNames) {
              if (prodBrandName.startsWith(`${bLower} `)) return true
            }
            return false
          })
          .map((b: any) => ({
            url: `${baseUrl}/brand/${encodeURIComponent(b.name)}`,
            lastModified: new Date(b.updatedAt || new Date()),
            changeFrequency: 'monthly' as const,
            priority: 1.0,
          }))
      : []

    const blogRoutes: MetadataRoute.Sitemap = Array.isArray(blogs)
      ? blogs.map((b: any) => ({
          url: `${baseUrl}/blog/${b.slug || b._id}`,
          lastModified: new Date(b.date || b.updatedAt || new Date()),
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        }))
      : []

    return [
      ...staticRoutes,
      ...categoryRoutes,
      ...productRoutes,
      ...brandRoutes,
      ...blogRoutes,
    ]
  } catch (error) {
    console.error('Sitemap direct DB generation error:', error)
    return staticRoutes
  }
}
