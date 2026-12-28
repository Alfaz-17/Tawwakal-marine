import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Category } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { getCache, setCache, invalidateCache } from '@/lib/cache';
import {
  categoryDivisionFromCoreCategory,
  isDisallowedOtherLabel,
  normalizeCoreCategory,
} from '@/lib/catalog/taxonomy';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const coreCategory = searchParams.get('coreCategory') || '';
    const division = searchParams.get('division') || '';

    // Check fast in-memory cache
    const cacheKey = `categories:${coreCategory}:${division}`;
    const cachedData = getCache(cacheKey);
    if (cachedData) {
      return NextResponse.json(cachedData, {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
          'X-Cache': 'HIT',
        },
      });
    }

    await connectToDatabase();

    const query: any = {};
    if (coreCategory) {
      const normalized = normalizeCoreCategory(coreCategory);
      query.coreCategory = normalized || coreCategory;
    }
    if (division) {
      query.$or = [{ division: division }, { division: 'both' }, { division: 'general' }];
    }

    const categories = await Category.find(query)
      .select('name slug coreCategory division displayOrder description image metaTitle metaDescription h1Heading keywords seoUpdatedAt')
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    setCache(cacheKey, categories, 300); // 5 minutes cache

    return NextResponse.json(categories, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Cache': 'MISS',
      },
    });
  } catch (error) {
    console.error('Categories GET error:', error);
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
    const body = await req.json();

    if (isDisallowedOtherLabel(body.name) || isDisallowedOtherLabel(body.slug)) {
      return NextResponse.json(
        { error: 'Catch-all "Other" or "General" categories are not permitted. Use Marine Automation, Industrial Automation, or Marine & Industrial Automation.' },
        { status: 400 }
      );
    }

    const normalizedCore =
      normalizeCoreCategory(body.coreCategory) ||
      normalizeCoreCategory(body.division) ||
      'Industrial Automation';

    const normalizedKeywords = Array.isArray(body.keywords)
      ? body.keywords.map((k: any) => String(k || '').trim()).filter(Boolean)
      : typeof body.keywords === 'string'
        ? body.keywords.split(',').map((k: string) => k.trim()).filter(Boolean)
        : [];

    const hasSeoOverrides = Boolean(
      (typeof body.metaTitle === 'string' && body.metaTitle.trim()) ||
      (typeof body.metaDescription === 'string' && body.metaDescription.trim()) ||
      (typeof body.h1Heading === 'string' && body.h1Heading.trim()) ||
      normalizedKeywords.length > 0
    );

    const categoryPayload = {
      ...body,
      coreCategory: normalizedCore,
      division: categoryDivisionFromCoreCategory(normalizedCore),
      ...(typeof body.metaTitle === 'string' ? { metaTitle: body.metaTitle.trim() } : {}),
      ...(typeof body.metaDescription === 'string' ? { metaDescription: body.metaDescription.trim() } : {}),
      ...(typeof body.h1Heading === 'string' ? { h1Heading: body.h1Heading.trim() } : {}),
      keywords: normalizedKeywords,
      ...(hasSeoOverrides ? { seoUpdatedAt: new Date() } : {}),
    };

    const category = await Category.create(categoryPayload);
    invalidateCache('categories');
    invalidateCache('stats');
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/sitemap.xml');
    if (category.slug) revalidatePath(`/products/${category.slug}`);
    return NextResponse.json(category);
  } catch (error: any) {
    console.error('Categories POST error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
