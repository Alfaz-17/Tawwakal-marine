import { NextResponse } from 'next/server'
import connectToDatabase from '@/lib/db'
import { Product, Category, Brand } from '@/lib/models'
import { getSession } from '@/lib/auth'
import { PUBLISHED_PRODUCT_FILTER, isProductIndexable } from '@/lib/seo/product-seo'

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
      const [products, categories, brands] = await Promise.all([
        Product.find(PUBLISHED_PRODUCT_FILTER)
          .select('slug _id title partNumber modelNumber sku description specifications category brand brandName status')
          .limit(500)
          .lean(),
        Category.find({}).select('slug _id').lean(),
        Brand.find({}).select('name _id').lean(),
      ])

      const indexableProducts = products.filter(isProductIndexable)
      const activeCategoryIds = new Set<string>()
      const activeBrandIds = new Set<string>()
      const activeBrandNames = new Set<string>()

      for (const p of indexableProducts as any[]) {
        if (p.category) activeCategoryIds.add(String(p.category))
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
        ...indexableProducts.map((p: any) => `${baseUrl}/product/${p.slug || p._id}`),
        ...categories
          .filter((c: any) => activeCategoryIds.has(String(c._id)))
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
