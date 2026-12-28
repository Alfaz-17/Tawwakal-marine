import { NextResponse } from 'next/server'
import connectToDatabase from '@/lib/db'
import { Product, Category, Brand, Blog } from '@/lib/models'
import { getSession } from '@/lib/auth'
import {
  STOREFRONT_PRODUCT_FILTER,
  getProductCanonicalUrl,
  isProductIndexable,
} from '@/lib/seo/product-seo'
import { isDisallowedOtherLabel } from '@/lib/catalog/taxonomy'

const INDEXNOW_KEY = '41e46c7f8a7d425b966f365bc9fa4219'
const HOST = 'tawwakalautomation.com'
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`

export async function POST(req: Request) {
  return handleIndexNow(req)
}

export async function GET(req: Request) {
  return handleIndexNow(req)
}

async function handleIndexNow(req: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let urlList: string[] = []

    try {
      const body = await req.json().catch(() => null)
      if (body && Array.isArray(body.urls) && body.urls.length > 0) {
        urlList = body.urls.filter(
          (u: unknown): u is string =>
            typeof u === 'string' && u.startsWith(`https://${HOST}`)
        )
      }
    } catch {
      // ignore
    }

    if (urlList.length === 0) {
      await connectToDatabase()
      const [products, categories, brands, blogs] = await Promise.all([
        Product.find(STOREFRONT_PRODUCT_FILTER)
          .select('slug _id title partNumber modelNumber sku description specifications category brand brandName status noindex canonicalOverride')
          .limit(5000)
          .lean(),
        Category.find({}).select('slug name _id').lean(),
        Brand.find({}).select('name _id').lean(),
        Blog.find({}).select('slug _id').lean(),
      ])

      const indexableProducts = products.filter(isProductIndexable)
      const activeBrandIds = new Set<string>()
      const activeBrandNames = new Set<string>()

      for (const p of indexableProducts as any[]) {
        if (p.brand) activeBrandIds.add(String(p.brand))
        if (p.brandName) activeBrandNames.add(String(p.brandName).trim().toLowerCase())
      }

      const baseUrl = `https://${HOST}`
      urlList = [
        baseUrl,
        `${baseUrl}/products`,
        `${baseUrl}/brands`,
        `${baseUrl}/about`,
        `${baseUrl}/contact`,
        `${baseUrl}/blog`,
        ...indexableProducts.map((p: any) => getProductCanonicalUrl(p, p.slug || String(p._id))),
        ...categories
          .filter((c: any) => !isDisallowedOtherLabel(c?.slug) && !isDisallowedOtherLabel(c?.name))
          .map((c: any) => `${baseUrl}/products/${c.slug || c._id}`),
        ...brands
          .filter((b: any) => {
            const bLower = String(b.name || '').trim().toLowerCase()
            if (!bLower) return false
            if (activeBrandIds.has(String(b._id)) || activeBrandNames.has(bLower)) return true
            for (const prodBrandName of activeBrandNames) {
              if (prodBrandName.startsWith(`${bLower} `)) return true
            }
            return false
          })
          .map((b: any) => `${baseUrl}/brand/${encodeURIComponent(b.name)}`),
        ...blogs.map((b: any) => `${baseUrl}/blog/${b.slug || b._id}`),
      ]
    }

    const payload = {
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList: urlList.slice(0, 10000),
    }

    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    })

    return NextResponse.json({
      success: true,
      status: res.status,
      submittedUrlsCount: payload.urlList.length,
      sampleUrls: payload.urlList.slice(0, 5),
    })
  } catch (error: any) {
    console.error('IndexNow submission error:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
