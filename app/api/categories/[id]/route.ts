import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Category } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { isValidObjectId } from 'mongoose';
import {
  categoryDivisionFromCoreCategory,
  isDisallowedOtherLabel,
  normalizeCoreCategory,
} from '@/lib/catalog/taxonomy';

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
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }

    await connectToDatabase();
    const existingCategory = (await Category.findById(id).select('slug previousSlugs').lean()) as any;
    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const body = await req.json();

    if (isDisallowedOtherLabel(body.name) || isDisallowedOtherLabel(body.slug)) {
      return NextResponse.json(
        { error: 'Catch-all "Other" or "General" categories are not permitted.' },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, any> = {};
    if (typeof body.name === 'string' && body.name.trim()) {
      updatePayload.name = body.name.trim();
      // Only auto-generate initial slug if this category does not already have a live URL slug.
      if (!existingCategory.slug && !body.slug) {
        updatePayload.slug = body.name
          .toLowerCase()
          .trim()
          .replace(/[^\w ]+/g, '')
          .replace(/ +/g, '-');
      }
    }
    if (
      typeof body.slug === 'string' &&
      body.slug.trim() &&
      (!existingCategory.slug || body.allowSlugChangeWithRedirect === true)
    ) {
      const nextSlug = body.slug.trim().toLowerCase();
      updatePayload.slug = nextSlug;
      if (existingCategory.slug && existingCategory.slug !== nextSlug) {
        const prevList: string[] = Array.isArray(existingCategory.previousSlugs)
          ? existingCategory.previousSlugs
          : [];
        updatePayload.previousSlugs = Array.from(
          new Set([...prevList, existingCategory.slug, String(existingCategory.slug).toLowerCase()])
        ).filter((s) => Boolean(s) && s !== nextSlug);
      }
    }
    if (body.coreCategory) {
      const normalizedCore = normalizeCoreCategory(body.coreCategory);
      if (!normalizedCore) {
        return NextResponse.json(
          { error: 'Core category must be Marine Automation, Industrial Automation, or Marine & Industrial Automation.' },
          { status: 400 }
        );
      }
      updatePayload.coreCategory = normalizedCore;
      updatePayload.division = categoryDivisionFromCoreCategory(normalizedCore);
    } else if (body.division) {
      const normalizedFromDiv = normalizeCoreCategory(body.division);
      if (normalizedFromDiv) {
        updatePayload.division = categoryDivisionFromCoreCategory(normalizedFromDiv);
      }
    }
    if (typeof body.image === 'string') updatePayload.image = body.image;
    if (typeof body.description === 'string') updatePayload.description = body.description;
    if (typeof body.displayOrder === 'number') updatePayload.displayOrder = body.displayOrder;

    let touchedSeo = false;
    if (typeof body.metaTitle === 'string') {
      updatePayload.metaTitle = body.metaTitle.trim();
      touchedSeo = true;
    }
    if (typeof body.metaDescription === 'string') {
      updatePayload.metaDescription = body.metaDescription.trim();
      touchedSeo = true;
    }
    if (typeof body.h1Heading === 'string') {
      updatePayload.h1Heading = body.h1Heading.trim();
      touchedSeo = true;
    }
    if (Array.isArray(body.keywords)) {
      updatePayload.keywords = body.keywords.map((k: any) => String(k || '').trim()).filter(Boolean);
      touchedSeo = true;
    } else if (typeof body.keywords === 'string') {
      updatePayload.keywords = body.keywords.split(',').map((k: string) => k.trim()).filter(Boolean);
      touchedSeo = true;
    }
    if (touchedSeo) {
      updatePayload.seoUpdatedAt = new Date();
    }

    const updatedCategory = await Category.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!updatedCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    invalidateCache('categories');
    invalidateCache('products');
    invalidateCache('stats');
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/sitemap.xml');
    if (updatedCategory.slug) {
      revalidatePath(`/products/${updatedCategory.slug}`);
    }

    return NextResponse.json(updatedCategory);
  } catch (error: any) {
    console.error('Category PUT error:', error);
    if (error?.name === 'ValidationError' || error?.code === 11000) {
      return NextResponse.json({ error: error.message || 'Validation failed' }, { status: 400 });
    }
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
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }

    await connectToDatabase();
    const deletedCategory = await Category.findByIdAndDelete(id);

    if (!deletedCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    invalidateCache('categories');
    invalidateCache('products');
    invalidateCache('stats');
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Category DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
