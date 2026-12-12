import connectToDatabase from '@/lib/db'
import { Product, Category, Brand, Blog } from '@/lib/models'
import { getCache, setCache } from '@/lib/cache'
import { PUBLISHED_PRODUCT_FILTER, isProductPublished } from '@/lib/seo/product-seo'
import mongoose from 'mongoose'

function serialize<T>(data: T): T {
  return JSON.parse(JSON.stringify(data))
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function getProductBySlug(slug: string) {
  try {
    await connectToDatabase()
    const isObjectId = mongoose.isValidObjectId(slug)
    const query = isObjectId
      ? { $or: [{ slug }, { _id: slug }] }
      : { slug }

    const product = await Product.findOne(query)
      .populate('category', 'name slug division _id')
      .populate('brand', 'name logo _id')
      .lean()

    if (!product || !isProductPublished(product)) return null
    return serialize(product)
  } catch (error) {
    console.error('Error fetching product by slug in server-data:', error)
    return null
  }
}

export async function getAllProductSlugs() {
  try {
    await connectToDatabase()
    const products = await Product.find(PUBLISHED_PRODUCT_FILTER).select('slug _id').lean()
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
    const andConditions: Record<string, any>[] = [PUBLISHED_PRODUCT_FILTER]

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

    let cursor = Product.find(query)
      .select('title slug partNumber modelNumber brandName condition image images category brand division sku status')
      .populate('category', 'name slug division')
      .populate('brand', 'name')
      .sort({ featured: -1, createdAt: -1 })

    if (options?.limit && options.limit > 0) {
      cursor = cursor.limit(options.limit)
    }

    const products = serialize(await cursor.lean())
    setCache(cacheKey, products, 30)
    return products
  } catch (error) {
    console.error('Error fetching products in server-data:', error)
    return []
  }
}

export async function getFeaturedProductsOrLatest(limit = 8) {
  const featured = await getProducts({ featured: true, limit })
  if (featured.length > 0) return featured
  return getProducts({ limit })
}

export async function getProductCount() {
  try {
    await connectToDatabase()
    return await Product.countDocuments(PUBLISHED_PRODUCT_FILTER)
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
      ? { $or: [{ slug: decoded }, { _id: decoded }, { name: regex }] }
      : { $or: [{ slug: decoded }, { name: regex }] }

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
    const brandNameRegex = new RegExp(`^${escapeRegex(searchName)}(?:\\s+.*)?$`, 'i')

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
      .select('title slug partNumber modelNumber brandName condition image images category brand division sku status')
      .populate('category', 'name slug division')
      .populate('brand', 'name')
      .sort({ featured: -1, createdAt: -1 })
      .lean()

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
