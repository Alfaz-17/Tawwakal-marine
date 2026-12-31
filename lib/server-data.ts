import connectToDatabase from '@/lib/db'
import { Product, Category, Brand, Blog } from '@/lib/models'
import { getCache, setCache } from '@/lib/cache'
import {
  PUBLISHED_PRODUCT_FILTER,
  STOREFRONT_PRODUCT_FILTER,
  buildFlexiblePartSearchPattern,
  extractPartCandidatesFromSlug,
  hasRealProductImage,
  isProductPublished,
  resolveProductWarranty,
} from '@/lib/seo/product-seo'
import mongoose from 'mongoose'

function serialize<T>(data: T): T {
  return JSON.parse(JSON.stringify(data))
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function getProductBySlug(slug: string) {
  let decodedSlug = slug
  try {
    decodedSlug = decodeURIComponent(slug)
  } catch {
    decodedSlug = slug
  }
  const cleanSlug = decodedSlug.trim().replace(/\/+$/, '')
  if (!cleanSlug) return null

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await connectToDatabase()
      const isObjectId = mongoose.isValidObjectId(cleanSlug)
      const query = isObjectId
        ? { $or: [{ slug: cleanSlug }, { _id: cleanSlug }] }
        : { slug: cleanSlug }

      let product = await Product.findOne(query)
        .select('-price')
        .populate('category', 'name slug division _id')
        .populate('brand', 'name logo _id')
        .lean()

      if (!product && !isObjectId) {
        const prevTokens = Array.from(new Set([cleanSlug, cleanSlug.toLowerCase()])).filter(Boolean)
        product = await Product.findOne({
          $and: [
            PUBLISHED_PRODUCT_FILTER,
            { previousSlugs: { $in: prevTokens } },
          ],
        })
          .select('-price')
          .populate('category', 'name slug division _id')
          .populate('brand', 'name logo _id')
          .lean()
      }

      if (!product && !isObjectId) {
        const partCandidates = extractPartCandidatesFromSlug(cleanSlug)
        const slugTokens = new Set(cleanSlug.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2))
        for (const candidate of partCandidates) {
          const flex = buildFlexiblePartSearchPattern(candidate)
          const rx = flex ? new RegExp(`^${flex}$`, 'i') : new RegExp(`^${escapeRegex(candidate)}$`, 'i')
          const matches = await Product.find({
            $and: [
              PUBLISHED_PRODUCT_FILTER,
              { slug: { $exists: true, $nin: ['', null] } },
              { $or: [{ partNumber: rx }, { modelNumber: rx }] },
            ],
          })
            .select('-price')
            .populate('category', 'name slug division _id')
            .populate('brand', 'name logo _id')
            .limit(6)
            .lean()
          if (matches.length === 1) {
            product = matches[0]
            break
          }
          if (matches.length > 1) {
            const scored = matches
              .map((m: any) => {
                const docTokens = `${m.brandName || ''} ${m.title || ''} ${m.slug || ''}`
                  .toLowerCase()
                  .split(/[^a-z0-9]+/)
                  .filter((t) => t.length >= 2)
                let overlap = 0
                for (const dt of new Set(docTokens)) {
                  if (slugTokens.has(dt)) overlap++
                }
                return { doc: m, overlap }
              })
              .sort((a, b) => b.overlap - a.overlap)
            if (scored[0].overlap >= 2 && scored[0].overlap - scored[1].overlap >= 2) {
              product = scored[0].doc
              break
            }
          }
        }
      }

      if (!product && !isObjectId) {
        const compactSlug = cleanSlug.toLowerCase().replace(/[^a-z0-9]/g, '')
        if (compactSlug.length >= 8) {
          const compactPattern = compactSlug.split('').map(escapeRegex).join('-*')
          const matches = await Product.find({
            $and: [
              PUBLISHED_PRODUCT_FILTER,
              { slug: { $exists: true, $nin: ['', null] } },
              { slug: new RegExp(`^${compactPattern}$`, 'i') },
            ],
          })
            .select('-price')
            .populate('category', 'name slug division _id')
            .populate('brand', 'name logo _id')
            .limit(2)
            .lean()
          if (matches.length === 1) {
            product = matches[0]
          }
        }
      }

      if (!product || !isProductPublished(product)) return null
      const serialized = serialize(product) as any
      serialized.warranty = resolveProductWarranty(serialized.warranty)
      return serialized
    } catch (error) {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 600))
        continue
      }
      console.error('Error fetching product by slug in server-data:', error)
      return null
    }
  }
  return null
}

export async function getAllProductSlugs() {
  try {
    await connectToDatabase()
    const products = await Product.find(STOREFRONT_PRODUCT_FILTER).select('slug _id').lean()
    return products.map((p: any) => p.slug || String(p._id)).filter(Boolean)
  } catch (error) {
    console.error('Error fetching product slugs in server-data:', error)
    return []
  }
}

export async function getProducts(options?: {
  categoryId?: string
  division?: string
  featured?: boolean
  limit?: number
}) {
  const cacheKey = `products:server:${options?.categoryId || ''}:${options?.division || ''}:${options?.featured ? '1' : ''}:${options?.limit || 0}`
  const cached = getCache<any[]>(cacheKey)
  if (cached) return cached

  try {
    await connectToDatabase()
    const query: Record<string, any> = {}
    const andConditions: Record<string, any>[] = [
      PUBLISHED_PRODUCT_FILTER,
      { slug: { $exists: true, $nin: ['', null] } },
    ]

    if (options?.categoryId) {
      query.category = options.categoryId
    }
    if (options?.division) {
      andConditions.push({ $or: [{ division: options.division }, { division: 'both' }] })
    }
    if (options?.featured) {
      query.featured = true
    }

    if (andConditions.length === 1) {
      Object.assign(query, andConditions[0])
    } else if (andConditions.length > 1) {
      query.$and = andConditions
    }

    const cursor = Product.find(query)
      .select('title slug partNumber modelNumber brandName condition availability warranty image images imageRightsConfirmed category brand division sku status featured createdAt')
      .populate('category', 'name slug division')
      .populate('brand', 'name')
      .sort({ featured: -1, imageRightsConfirmed: -1, createdAt: -1 })

    if (options?.limit && options.limit > 0) {
      cursor.limit(Math.max(options.limit * 2, 72))
    }

    const rawProducts = (serialize(await cursor.lean()) as any[]).map((p) => ({
      ...p,
      warranty: resolveProductWarranty(p.warranty),
    }))
    rawProducts.sort((a, b) => {
      const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
      if (featDiff !== 0) return featDiff
      const realDiff = (hasRealProductImage(b) ? 1 : 0) - (hasRealProductImage(a) ? 1 : 0)
      if (realDiff !== 0) return realDiff
      return 0
    })
    const products = options?.limit && options.limit > 0 ? rawProducts.slice(0, options.limit) : rawProducts
    setCache(cacheKey, products, 30)
    return products
  } catch (error) {
    console.error('Error fetching products in server-data:', error)
    return []
  }
}

export async function getFeaturedProductsOrLatest(limit = 8) {
  return getProducts({ limit })
}

export async function getRelatedProducts(product: any, limit = 4) {
  if (!product?._id) return []
  const productId = String(product._id)
  const brandId = product?.brand?._id ? String(product.brand._id) : (typeof product?.brand === 'string' ? product.brand : '')
  const brandName = String(product?.brandName || product?.brand?.name || '').trim()
  const categoryId = product?.category?._id ? String(product.category._id) : (typeof product?.category === 'string' ? product.category : '')
  const partSeed = String(product?.partNumber || product?.modelNumber || '').replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 4)

  const cacheKey = `products:related:${productId}:${limit}`
  const cached = getCache<any[]>(cacheKey)
  if (cached) return cached

  try {
    await connectToDatabase()
    const results: any[] = []
    const seen = new Set<string>([productId])

    // 1. Prioritize same manufacturer / brand across all categories (e.g. Lenze 8200 <-> Lenze 8400, Messung MS-100T-PE <-> MS-60T-PE)
    const brandOr: Record<string, any>[] = []
    if (brandId && mongoose.isValidObjectId(brandId)) {
      brandOr.push({ brand: brandId })
    }
    if (brandName) {
      brandOr.push({ brandName: new RegExp(`^${escapeRegex(brandName)}$`, 'i') })
    }

    if (brandOr.length > 0) {
      const sameBrand = serialize(
        await Product.find({
          $and: [
            PUBLISHED_PRODUCT_FILTER,
            { slug: { $exists: true, $nin: ['', null] } },
            { _id: { $ne: product._id } },
            { $or: brandOr },
          ],
        })
          .select('title slug partNumber modelNumber brandName condition availability image images category brand division sku status featured')
          .populate('category', 'name slug division')
          .populate('brand', 'name')
          .sort({ featured: -1, createdAt: -1 })
          .limit(limit * 4)
          .lean()
      )

      sameBrand.sort((a: any, b: any) => {
        const aCatMatch = categoryId && String(a?.category?._id || a?.category) === categoryId ? 2 : 0
        const bCatMatch = categoryId && String(b?.category?._id || b?.category) === categoryId ? 2 : 0
        const aSeries = partSeed.length >= 2 && `${a?.partNumber || ''} ${a?.title || ''}`.toUpperCase().includes(partSeed) ? 1 : 0
        const bSeries = partSeed.length >= 2 && `${b?.partNumber || ''} ${b?.title || ''}`.toUpperCase().includes(partSeed) ? 1 : 0
        const aReal = hasRealProductImage(a) ? 4 : 0
        const bReal = hasRealProductImage(b) ? 4 : 0
        return (bReal + bCatMatch + bSeries) - (aReal + aCatMatch + aSeries)
      })

      for (const item of sameBrand) {
        const id = String(item._id)
        if (!seen.has(id)) {
          seen.add(id)
          results.push(item)
          if (results.length >= limit) break
        }
      }
    }

    // 2. Only fall back to same category when zero same-brand products exist
    if (results.length === 0 && categoryId && mongoose.isValidObjectId(categoryId)) {
      const sameCat = serialize(
        await Product.find({
          $and: [
            PUBLISHED_PRODUCT_FILTER,
            { slug: { $exists: true, $nin: ['', null] } },
            { _id: { $ne: product._id } },
            { category: categoryId },
          ],
        })
          .select('title slug partNumber modelNumber brandName condition availability image images category brand division sku status featured')
          .populate('category', 'name slug division')
          .populate('brand', 'name')
          .sort({ featured: -1, createdAt: -1 })
          .limit(limit * 2)
          .lean()
      )

      sameCat.sort((a: any, b: any) => (hasRealProductImage(b) ? 1 : 0) - (hasRealProductImage(a) ? 1 : 0))

      for (const item of sameCat) {
        const id = String(item._id)
        if (!seen.has(id)) {
          seen.add(id)
          results.push(item)
          if (results.length >= limit) break
        }
      }
    }

    setCache(cacheKey, results, 30)
    return results
  } catch (error) {
    console.error('Error fetching related products:', error)
    return []
  }
}

export async function getCategoryProductCounts(): Promise<Record<string, number>> {
  const cacheKey = 'categories:server:counts'
  const cached = getCache<Record<string, number>>(cacheKey)
  if (cached) return cached

  try {
    await connectToDatabase()
    const grouped = await Product.aggregate([
      { $match: STOREFRONT_PRODUCT_FILTER },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ])
    const counts: Record<string, number> = {}
    for (const row of grouped) {
      if (row?._id) counts[String(row._id)] = Number(row.count || 0)
    }
    setCache(cacheKey, counts, 30)
    return counts
  } catch (error) {
    console.error('Error aggregating category product counts:', error)
    return {}
  }
}

export async function getActiveBrands() {
  const cacheKey = 'brands:server:active'
  const cached = getCache<any[]>(cacheKey)
  if (cached) return cached

  try {
    await connectToDatabase()
    const [brands, products] = await Promise.all([
      Brand.find({}).sort({ name: 1 }).lean(),
      Product.find(STOREFRONT_PRODUCT_FILTER).select('brand brandName').lean(),
    ])
    const activeBrandIds = new Set<string>()
    const activeBrandNames = new Set<string>()
    const activeBrandCompacts = new Set<string>()
    for (const p of products as any[]) {
      if (p.brand) activeBrandIds.add(String(p.brand))
      if (p.brandName && String(p.brandName).trim()) {
        const clean = String(p.brandName).trim().toLowerCase()
        activeBrandNames.add(clean)
        activeBrandCompacts.add(clean.replace(/[^a-z0-9]/g, ''))
      }
    }
    const filtered = serialize(
      brands.filter((b: any) => {
        const bLower = String(b.name || '').trim().toLowerCase()
        if (!bLower) return false
        const bCompact = bLower.replace(/[^a-z0-9]/g, '')
        if (
          activeBrandIds.has(String(b._id)) ||
          activeBrandNames.has(bLower) ||
          activeBrandCompacts.has(bCompact)
        ) {
          return true
        }
        for (const prodBrandName of activeBrandNames) {
          if (prodBrandName.startsWith(`${bLower} `) || bLower.startsWith(`${prodBrandName} `)) return true
        }
        return false
      })
    )
    setCache(cacheKey, filtered, 30)
    return filtered
  } catch (error) {
    console.error('Error fetching active brands:', error)
    return getAllBrands()
  }
}

export async function getProductCount() {
  try {
    await connectToDatabase()
    return await Product.countDocuments(STOREFRONT_PRODUCT_FILTER)
  } catch {
    return 0
  }
}

export async function getCategoryBySlug(slugOrName: string) {
  try {
    await connectToDatabase()
    const decoded = decodeURIComponent(slugOrName)
    const isObjectId = mongoose.isValidObjectId(decoded)
    const escaped = escapeRegex(decoded)
    const regex = new RegExp(`^${escaped.replace(/-/g, '[ -]')}$`, 'i')

    const query = isObjectId
      ? { $or: [{ slug: decoded }, { _id: decoded }, { name: regex }, { previousSlugs: { $in: [decoded, decoded.toLowerCase()] } }] }
      : { $or: [{ slug: decoded }, { name: regex }, { previousSlugs: { $in: [decoded, decoded.toLowerCase()] } }] }

    let category = await Category.findOne(query).lean()
    if (category) return serialize(category)

    // Fallback: hyphenated name comparison
    const allCategories = await Category.find({}).lean()
    const matched = allCategories.find(
      (c: any) =>
        c.name?.toLowerCase().trim().replace(/[^\w ]+/g, '').replace(/ +/g, '-') === decoded.toLowerCase()
    )
    return matched ? serialize(matched) : null
  } catch (error) {
    console.error('Error fetching category in server-data:', error)
    return null
  }
}

export async function getAllCategories() {
  const cacheKey = 'categories:server:all'
  const cached = getCache<any[]>(cacheKey)
  if (cached) return cached

  try {
    await connectToDatabase()
    const categories = serialize(await Category.find({}).sort({ displayOrder: 1, name: 1 }).lean())
    setCache(cacheKey, categories, 30)
    return categories
  } catch (error) {
    console.error('Error fetching all categories in server-data:', error)
    return []
  }
}

export async function getAllBrands() {
  const cacheKey = 'brands:server:all'
  const cached = getCache<any[]>(cacheKey)
  if (cached) return cached

  try {
    await connectToDatabase()
    const brands = serialize(await Brand.find({}).sort({ name: 1 }).lean())
    setCache(cacheKey, brands, 30)
    return brands
  } catch (error) {
    console.error('Error fetching all brands in server-data:', error)
    return []
  }
}

export async function getBrandInfoAndProducts(brandParam: string) {
  try {
    await connectToDatabase()
    const decoded = decodeURIComponent(brandParam)
    const normalized = decoded.replace(/-/g, ' ')
    const brands = await Brand.find({}).lean()

    const decodedLower = decoded.toLowerCase()
    const normalizedLower = normalized.toLowerCase()
    const targetBrand = brands.find(
      (b: any) =>
        String(b._id) === brandParam ||
        b.name?.toLowerCase() === decodedLower ||
        b.name?.toLowerCase().replace(/\s+/g, '-') === brandParam.toLowerCase() ||
        b.name?.toLowerCase() === normalizedLower
    )

    const searchName = (targetBrand as any)?.name || normalized
    const searchLower = searchName.toLowerCase()
    const brandNameRegex = new RegExp(`^${escapeRegex(searchName).replace(/\\-|\\s+/g, '[\\s-]*')}(?:\\s+.*)?$`, 'i')

    const matchedBrandIds = brands
      .filter((b: any) => {
        const bLower = String(b.name || '').toLowerCase()
        return String(b._id) === String(targetBrand?._id) || bLower === searchLower || bLower.startsWith(`${searchLower} `)
      })
      .map((b: any) => b._id)

    const orConditions: Record<string, any>[] = [{ brandName: brandNameRegex }]
    if (matchedBrandIds.length > 0) {
      orConditions.push({ brand: { $in: matchedBrandIds } })
    }

    const products = await Product.find({
      $and: [{ $or: orConditions }, PUBLISHED_PRODUCT_FILTER],
    })
      .select('title slug partNumber modelNumber brandName condition availability image images category brand division sku status featured')
      .populate('category', 'name slug division')
      .populate('brand', 'name')
      .sort({ featured: -1, createdAt: -1 })
      .lean()

    products.sort((a: any, b: any) => (hasRealProductImage(b) ? 1 : 0) - (hasRealProductImage(a) ? 1 : 0))

    return {
      brandInfo: targetBrand ? serialize(targetBrand) : null,
      products: serialize(products),
    }
  } catch (error) {
    console.error('Error fetching brand info and products in server-data:', error)
    return { brandInfo: null, products: [] }
  }
}

export async function getBlogBySlug(slug: string) {
  try {
    await connectToDatabase()
    const isObjectId = mongoose.isValidObjectId(slug)
    const query = isObjectId
      ? { $or: [{ slug }, { _id: slug }] }
      : { slug }

    const blog = await Blog.findOne(query).lean()
    if (!blog) return null
    return serialize(blog)
  } catch (error) {
    console.error('Error fetching blog in server-data:', error)
    return null
  }
}

export async function getAllBlogs() {
  try {
    await connectToDatabase()
    const blogs = await Blog.find({}).sort({ date: -1, createdAt: -1 }).lean()
    return serialize(blogs)
  } catch (error) {
    console.error('Error fetching all blogs in server-data:', error)
    return []
  }
}
