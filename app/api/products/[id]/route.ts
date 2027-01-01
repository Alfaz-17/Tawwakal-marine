import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { findOrCreateBrand } from '@/lib/catalog/linked-records';
import { Product, Brand } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from 'mongoose';
import { getCache, setCache, invalidateCache } from '@/lib/cache';
import { isProductPublished, resolveProductWarranty } from '@/lib/seo/product-seo';
import { validateAndNormalizeProductPayload } from '@/lib/product-validation';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cacheKey = `product:${id}`;
    const cachedProduct = getCache(cacheKey);
    if (cachedProduct) {
      return NextResponse.json(cachedProduct, {
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
          'X-Cache': 'HIT',
        },
      });
    }

    await connectToDatabase();

    let product;
    if (isValidObjectId(id)) {
      product = await Product.findById(id).select('-price').populate('category').populate('brand').lean();
    } else {
      product = await Product.findOne({ $or: [{ slug: id }, { previousSlugs: id }] })
        .select('-price')
        .populate('category')
        .populate('brand')
        .lean();
    }

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (!isProductPublished(product)) {
      const session = await getSession();
      if (!session) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }
    }

    const normalizedProduct = {
      ...product,
      warranty: resolveProductWarranty((product as any).warranty),
    };

    setCache(cacheKey, normalizedProduct, 180);

    return NextResponse.json(normalizedProduct, {
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
        'X-Cache': 'MISS',
      },
    });
  } catch (error) {
    console.error('Product GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();

    let deletedProduct;
    if (isValidObjectId(id)) {
      deletedProduct = await Product.findByIdAndDelete(id);
    } else {
      deletedProduct = await Product.findOneAndDelete({ slug: id });
    }

    if (!deletedProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    invalidateCache('product');
    invalidateCache('products');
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
    revalidatePath(`/product/${deletedProduct.slug || id}`);

    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Product DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();
    const rawBody = await req.json();
    const validation = validateAndNormalizeProductPayload(rawBody, 'update');
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const body = validation.data;

    // Auto-resolve Brand ObjectId if brandName is provided
    if (body.brandName) {
      const brandRegex = new RegExp(`^${escapeRegex(String(body.brandName)).replace(/[\s-]+/g, '[\\s-]*')}(?:\\s+.*)?$`, 'i');
      const matchedBrand = await Brand.findOne({ name: brandRegex }).select('_id').lean() as any;
      const brand = matchedBrand || await findOrCreateBrand(body.brandName);
      if (brand) body.brand = brand._id;
    }

    if ((body.status === 'verified' || body.status === 'published') && !body.verifiedAt) {
      body.verifiedAt = new Date();
    }

    const existingProduct = await (isValidObjectId(id)
      ? Product.findById(id).select('slug previousSlugs').lean()
      : Product.findOne({ $or: [{ slug: id }, { previousSlugs: id }] }).select('slug previousSlugs').lean()) as any;

    if (!existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const existingSlug = String(existingProduct.slug || '').trim();
    const hasLockedLiveSlug = Boolean(existingSlug && !/^[0-9a-fA-F]{24}$/.test(existingSlug));

    if (hasLockedLiveSlug && body.slug && body.slug !== existingSlug) {
      if (rawBody?.allowSlugChangeWithRedirect === true) {
        const prevList: string[] = Array.isArray(existingProduct.previousSlugs) ? existingProduct.previousSlugs : [];
        body.previousSlugs = Array.from(
          new Set([...prevList, existingSlug, existingSlug.toLowerCase()])
        ).filter((s) => Boolean(s) && s !== body.slug);
      } else {
        // Lock live product URLs against silent admin changes that cause 404s.
        delete body.slug;
      }
    } else if (body.slug && existingSlug && body.slug !== existingSlug) {
      const prevList: string[] = Array.isArray(existingProduct.previousSlugs) ? existingProduct.previousSlugs : [];
      body.previousSlugs = Array.from(
        new Set([...prevList, existingSlug, existingSlug.toLowerCase()])
      ).filter((s) => Boolean(s) && s !== body.slug);
    }

    const updatedProduct = await Product.findByIdAndUpdate(existingProduct._id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    invalidateCache('product');
    invalidateCache('products');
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
    if (existingProduct.slug && existingProduct.slug !== updatedProduct.slug) {
      revalidatePath(`/product/${existingProduct.slug}`);
    }
    revalidatePath(`/product/${updatedProduct.slug || id}`);

    return NextResponse.json(updatedProduct);
  } catch (error: any) {
    console.error('Product PUT error:', error);
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: 'Another product already uses this URL slug. Please include a unique part number or suffix.' },
        { status: 400 }
      );
    }
    if (error?.name === 'ValidationError') {
      return NextResponse.json({ error: error.message || 'Invalid product update' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
