import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Category } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { isValidObjectId } from 'mongoose';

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
    const body = await req.json();

    const updatePayload: Record<string, any> = {};
    if (typeof body.name === 'string' && body.name.trim()) {
      updatePayload.name = body.name.trim();
      if (!body.slug) {
        updatePayload.slug = body.name
          .toLowerCase()
          .trim()
          .replace(/[^\w ]+/g, '')
          .replace(/ +/g, '-');
      }
    }
    if (typeof body.slug === 'string' && body.slug.trim()) {
      updatePayload.slug = body.slug.trim().toLowerCase();
    }
    if (body.coreCategory) updatePayload.coreCategory = body.coreCategory;
    if (body.division) updatePayload.division = body.division;
    if (typeof body.image === 'string') updatePayload.image = body.image;
    if (typeof body.description === 'string') updatePayload.description = body.description;
    if (typeof body.displayOrder === 'number') updatePayload.displayOrder = body.displayOrder;

    const updatedCategory = await Category.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!updatedCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    invalidateCache('categories');
    invalidateCache('products');
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/sitemap.xml');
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
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Category DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
