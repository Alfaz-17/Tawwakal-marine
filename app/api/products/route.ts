import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { findOrCreateBrand } from '@/lib/catalog/linked-records';
import { Product, Category, Brand } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from 'mongoose';
import { getCache, setCache, invalidateCache } from '@/lib/cache';
import {
  PUBLISHED_PRODUCT_FILTER,
  hasRealProductImage,
  buildFlexiblePartSearchPattern,
  resolveProductWarranty,
} from '@/lib/seo/product-seo';
import {
  slugifyProductTitle,
  validateAndNormalizeProductPayload,
} from '@/lib/product-validation';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');
    const featured = searchParams.get('featured');
    const division = searchParams.get('division');
    const condition = searchParams.get('condition');
    const availability = searchParams.get('availability');
    const sortMode = searchParams.get('sort') === 'newest' ? 'newest' : 'featured';
    const q = searchParams.get('q') || searchParams.get('search');
    const includeUnpublishedParam = searchParams.get('includeUnpublished') === 'true';
    const parsedLimit = parseInt(searchParams.get('limit') || '0', 10);
    const parsedPage = parseInt(searchParams.get('page') || '1', 10);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 500) : 0;
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const includeUnpublished = includeUnpublishedParam ? Boolean(await getSession()) : false;

    const cacheKey = `products:${category || ''}:${brand || ''}:${featured || ''}:${division || ''}:${condition || ''}:${availability || ''}:${sortMode}:${q || ''}:${limit}:${page}:${includeUnpublished ? 'all' : 'pub'}`;
    const cachedData = getCache<{ items: any[]; total: number } | any[]>(cacheKey);
    if (cachedData) {
      const items = Array.isArray(cachedData) ? cachedData : cachedData.items;
      const total = Array.isArray(cachedData) ? cachedData.length : cachedData.total;
      return NextResponse.json(items, {
        headers: {
          'Cache-Control': includeUnpublished ? 'private, no-store' : 'public, s-maxage=60, stale-while-revalidate=300',
          'X-Cache': 'HIT',
          'X-Total-Count': String(total),
        },
      });
    }

    await connectToDatabase();

    const query: Record<string, any> = {};
    const andConditions: Record<string, any>[] = [];

    if (!includeUnpublished) {
      andConditions.push(PUBLISHED_PRODUCT_FILTER);
    }

    // Filter by Division (industrial-automation vs marine-automation vs both)
    if (division && division !== 'all') {
      if (division === 'both') {
        andConditions.push({
          $or: [
            { division: 'both' },
            { coreCategory: 'Marine & Industrial Automation' },
          ],
        });
      } else {
        andConditions.push({
          $or: [
            { division },
            { division: 'both' },
          ],
        });
      }
    }

    // Filter by Condition
    if (condition && condition !== 'all') {
      if (condition === 'new') {
        andConditions.push({
          condition: { $in: ['new-unused', 'new', 'brand-new-sealed', 'new-open-box'] },
        });
      } else {
        andConditions.push({ condition });
      }
    }

    // Filter by Availability
    if (availability && availability !== 'all') {
      andConditions.push({ availability });
    }

    // Filter by Category (slug or ObjectId)
    if (category) {
      if (isValidObjectId(category)) {
        query.category = category;
      } else {
        const foundCat = await Category.findOne({ slug: category }).select('_id').lean();
        if (foundCat) {
          query.category = (foundCat as any)._id;
        } else {
          return NextResponse.json([]);
        }
      }
    }

    // Filter by Brand (slug, name, or ObjectId) - matches both Brand ObjectId ref and brandName string
    if (brand) {
      if (isValidObjectId(brand)) {
        const foundBrand = await Brand.findById(brand).select('_id name').lean() as any;
        const brandOr: Record<string, any>[] = [{ brand }];
        if (foundBrand?.name) {
          brandOr.push({ brandName: new RegExp(`^${escapeRegex(foundBrand.name)}$`, 'i') });
        }
        andConditions.push({ $or: brandOr });
      } else {
        const decoded = decodeURIComponent(brand);
        const normalizedPattern = escapeRegex(decoded).replace(/[-\s]+/g, '[\\s-]*');
        const foundBrand = await Brand.findOne({
          name: { $regex: new RegExp(`^${normalizedPattern}$`, 'i') },
        }).select('_id name').lean() as any;

        const brandOr: Record<string, any>[] = [
          { brandName: new RegExp(`^${normalizedPattern}$`, 'i') },
        ];
        if (foundBrand) {
          brandOr.push({ brand: foundBrand._id });
        }
        andConditions.push({ $or: brandOr });
      }
    }

    if (featured === 'true') {
      query.featured = true;
    }

    // Search across Part Number, Model Number, Title, Brand, SKU, Keywords (including separator-agnostic part matches)
    if (q && q.trim()) {
      const escapedQ = escapeRegex(q.trim());
      const searchRegex = new RegExp(escapedQ, 'i');
      const flexPattern = buildFlexiblePartSearchPattern(q.trim());
      const flexRegex = flexPattern ? new RegExp(flexPattern, 'i') : null;

      const orConditions: Record<string, any>[] = [
        { partNumber: searchRegex },
        { modelNumber: searchRegex },
        { title: searchRegex },
        { brandName: searchRegex },
        { sku: searchRegex },
        { keywords: searchRegex },
      ];

      if (flexRegex) {
        orConditions.push(
          { partNumber: flexRegex },
          { modelNumber: flexRegex },
          { sku: flexRegex },
          { title: flexRegex },
          { keywords: flexRegex }
        );
      }

      andConditions.push({ $or: orConditions });
    }

    if (andConditions.length === 1) {
      Object.assign(query, andConditions[0]);
    } else if (andConditions.length > 1) {
      query.$and = andConditions;
    }

    const productsQuery = Product.find(query)
      .select(
        includeUnpublished
          ? 'title slug partNumber modelNumber brandName coreCategory availability condition image images category brand featured division originLocation warranty testingStatus sku status datasheetUrl verificationSource verifiedAt imageRightsConfirmed description metaTitle metaDescription keywords specifications seoApproved noindex seoGeneratedAt seoPromptVersion imageAlts reviews faq gtin focusKeyword secondaryKeywords summary altPartNumbers alternatePartNumbers'
          : 'title slug partNumber modelNumber brandName availability condition image images category brand featured division originLocation warranty testingStatus sku status datasheetUrl verificationSource verifiedAt imageRightsConfirmed'
      )
      .populate('category', 'name slug division')
      .populate('brand', 'name logo')
      .sort(
        sortMode === 'newest'
          ? { createdAt: -1, _id: -1 }
          : { featured: -1, imageRightsConfirmed: -1, createdAt: -1 }
      );

    const rawProducts = await productsQuery.lean();
    if (!includeUnpublished && sortMode !== 'newest') {
      rawProducts.sort((a: any, b: any) => {
        const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (featDiff !== 0) return featDiff;
        const realDiff = (hasRealProductImage(b) ? 1 : 0) - (hasRealProductImage(a) ? 1 : 0);
        if (realDiff !== 0) return realDiff;
        return 0;
      });
    }

    const total = rawProducts.length;
    const slicedProducts = limit > 0
      ? rawProducts.slice((page - 1) * limit, (page - 1) * limit + limit)
      : rawProducts;

    const products = slicedProducts.map((p: any) => ({
      ...p,
      warranty: resolveProductWarranty(p.warranty),
    }));

    setCache(cacheKey, { items: products, total }, q ? 30 : 120);

    return NextResponse.json(products, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        'X-Cache': 'MISS',
        'X-Total-Count': String(total),
      },
    });
  } catch (error) {
    console.error('Products GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const rawBody = await req.json();
    const validation = validateAndNormalizeProductPayload(rawBody, 'create');
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const body = validation.data;

    // Auto-resolve Brand ObjectId from brandName so brand filters & pages always match
    if (body.brandName && !body.brand) {
      const brandRegex = new RegExp(`^${escapeRegex(body.brandName).replace(/[\s-]+/g, '[\\s-]*')}(?:\\s+.*)?$`, 'i');
      const matchedBrand = await Brand.findOne({ name: brandRegex }).select('_id').lean() as any;
      const brand = matchedBrand || await findOrCreateBrand(body.brandName);
      if (brand) body.brand = brand._id;
    }

    // Ensure unique slug before insert
    const slugSource = body.slug || (
      body.partNumber && !body.title.toLowerCase().includes(body.partNumber.toLowerCase())
        ? `${body.title} ${body.partNumber}`
        : body.title
    );
    const baseSlug = slugifyProductTitle(slugSource) || `product-${Date.now().toString(36)}`;
    const existingSlug = await Product.findOne({ slug: baseSlug }).select('_id').lean();
    body.slug = existingSlug ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const product = await Product.create(body);
    invalidateCache('products');
    invalidateCache('product');
    invalidateCache('categories');
    invalidateCache('brands');
    invalidateCache('stats');

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/products/[category]', 'page');
    revalidatePath('/brands');
    revalidatePath('/brand/[brandName]', 'page');
    revalidatePath('/sitemap.xml');
    revalidatePath('/image-sitemap.xml');
    if (product.slug) revalidatePath(`/product/${product.slug}`);

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error('Products POST error details:', error);
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: 'A product with this URL slug already exists. Please use a unique slug or part number suffix.' },
        { status: 400 }
      );
    }
    if (error?.name === 'ValidationError') {
      return NextResponse.json({ error: error.message || 'Invalid product data' }, { status: 400 });
    }
    return NextResponse.json({
      error: error.message || 'Internal Server Error',
    }, { status: 500 });
  }
}
