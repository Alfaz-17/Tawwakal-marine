import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Product } from '@/lib/models'
import {
  STOREFRONT_PRODUCT_FILTER,
  buildProductImageSeoEntries,
  getProductCanonicalUrl,
  hasRealProductImage,
  isProductIndexable,
} from '@/lib/seo/product-seo'
import { getProductGalleryImages } from '@/lib/product-image'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectDB()
    const products = await Product.find(STOREFRONT_PRODUCT_FILTER)
      .select('slug _id title partNumber modelNumber sku description specifications condition keywords image images brand brandName category status noindex canonicalOverride seoApproved imageAlts')
      .populate('category', 'name')
      .populate('brand', 'name')
      .lean()

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`

    for (const product of products) {
      if (!isProductIndexable(product) || !hasRealProductImage(product)) continue
      const slug = typeof (product as any).slug === 'string' ? (product as any).slug.trim() : ''
      if (!slug) continue
      const productUrl = getProductCanonicalUrl(product as any, slug)
      if (!productUrl.startsWith('https://tawwakalautomation.com/product/')) continue

      const imageEntries = buildProductImageSeoEntries(
        product as any,
        slug,
        getProductGalleryImages(product as any)
      )

      if (imageEntries.length > 0) {
        xml += `  <url>
    <loc>${escapeXml(productUrl)}</loc>
`
        for (const imgEntry of imageEntries) {
          xml += `    <image:image>
      <image:loc>${escapeXml(imgEntry.url)}</image:loc>
      <image:title>${escapeXml(imgEntry.title)}</image:title>
      <image:caption>${escapeXml(imgEntry.caption)}</image:caption>
      <image:geo_location>Bhavnagar, Gujarat, India</image:geo_location>
    </image:image>
`
        }
        xml += `  </url>
`
      }
    }

    xml += `</urlset>`

    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch (error) {
    console.error('Image sitemap generation error:', error)
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`,
      { headers: { 'Content-Type': 'application/xml' } }
    )
  }
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
