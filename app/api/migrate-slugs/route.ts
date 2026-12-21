import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Product } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import {
  buildCanonicalProductSlug,
  isProductSlugCanonical,
  normalizeProductSlug,
} from '@/lib/seo/product-seo';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    // 1. Migrate Products with missing, ObjectId, hyphenless, or missing-part-number slugs
    const products = await Product.find({});
    let productCount = 0;
    const migrated: Array<{ from: string; to: string }> = [];

    for (const product of products) {
      const currentSlug = String(product.slug || '').trim();
      const needsFix =
        !currentSlug ||
        currentSlug.length < 5 ||
        /^[0-9a-fA-F]{24}$/.test(currentSlug) ||
        !isProductSlugCanonical(product);

      if (!needsFix) continue;

      const candidateBase =
        buildCanonicalProductSlug(product) ||
        normalizeProductSlug(product.title) ||
        `product-${String(product._id).slice(-6)}`;

      const existingOwner = await Product.findOne({
        slug: candidateBase,
        _id: { $ne: product._id },
      })
        .select('_id')
        .lean();

      const nextSlug = existingOwner
        ? `${candidateBase}-${String(product._id).slice(-4)}`
        : candidateBase;

      if (nextSlug === currentSlug) continue;

      if (currentSlug) {
        const prevList: string[] = Array.isArray(product.previousSlugs) ? product.previousSlugs : [];
        product.previousSlugs = Array.from(
          new Set([...prevList, currentSlug, currentSlug.toLowerCase()])
        ).filter((s) => Boolean(s) && s !== nextSlug);
      }

      product.slug = nextSlug;
      await product.save();
      productCount++;
      migrated.push({ from: currentSlug || String(product._id), to: nextSlug });
    }

    // 2. Migrate Categories
    const { Category } = await import('@/lib/models');
    const categories = await Category.find({});
    let categoryCount = 0;
    for (const cat of categories) {
      const needsFix = !cat.slug || cat.slug.length < 3 || /^[0-9a-fA-F]{24}$/.test(cat.slug);
      if (needsFix) {
        cat.slug = normalizeProductSlug(cat.name);
        await cat.save();
        categoryCount++;
      }
    }

    if (productCount > 0 || categoryCount > 0) {
      invalidateCache('product');
      invalidateCache('products');
      invalidateCache('categories');
      revalidatePath('/');
      revalidatePath('/products');
      revalidatePath('/sitemap.xml');
      revalidatePath('/image-sitemap.xml');
      for (const item of migrated) {
        revalidatePath(`/product/${item.from}`);
        revalidatePath(`/product/${item.to}`);
      }
    }

    return NextResponse.json({
      message: `Migrated ${productCount} products and ${categoryCount} categories.`,
      productCount,
      categoryCount,
      migrated,
    });
  } catch (error) {
    console.error('Migration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
