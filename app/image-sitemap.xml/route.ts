import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Product } from '@/lib/models'
import { PUBLISHED_PRODUCT_FILTER, isProductIndexable } from '@/lib/seo/product-seo'
import { getProductGalleryImages } from '@/lib/product-image'

export async function GET() {
  const baseUrl = 'https://tawwakalautomation.com'

  try {
    await connectDB()
    const products = await Product.find({
      $and: [
        PUBLISHED_PRODUCT_FILTER,
        {
          $or: [
            { image: { $exists: true, $nin: ['', null, '/placeholder.svg', '/product-placeholder.png'], $not: /^\/categories\//i } },
            { 'images.0': { $exists: true } },
          ],
        },
      ],
    })
      .select('slug _id title partNumber modelNumber sku description specifications image images brand brandName category status')
      .populate('category', 'name')
      .populate('brand', 'name')
      .lean()

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`

    for (const product of products) {
      if (!isProductIndexable(product)) continue
      const slug = (product as any).slug || (product as any)._id.toString()
      const productUrl = `${baseUrl}/product/${slug}`
      const brandName = (product as any).brandName || ((product as any).brand?.name) || ''
      const categoryName = (product as any).category?.name || 'Marine & Industrial Equipment'

      const imageTitle = `${(product as any).title}${brandName ? ` by ${brandName}` : ''} - ${categoryName} | Tawwakal Automation`
      const imageCaption = (product as any).description
        ? (product as any).description.substring(0, 250)
        : `${(product as any).title} - ${categoryName} supplied by Tawwakal Automation.`

      const allImages: string[] = getProductGalleryImages(product as any).map((img) =>
        img.startsWith('http') ? img : `${baseUrl}${img}`
      )

      if (allImages.length > 0) {
        xml += `  <url>
    <loc>${escapeXml(productUrl)}</loc>
`
        for (const imgUrl of allImages) {
          xml += `    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
      <image:title>${escapeXml(imageTitle)}</image:title>
      <image:caption>${escapeXml(imageCaption)}</image:caption>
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
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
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
