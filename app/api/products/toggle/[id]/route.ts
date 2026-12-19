import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Product } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from 'mongoose';
import { invalidateCache } from '@/lib/cache';

export async function POST(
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
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    await connectToDatabase();

    const product = await Product.findById(id).select('featured slug').lean() as any;
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const nextFeatured = !product.featured;
    await Product.updateOne({ _id: id }, { $set: { featured: nextFeatured } });

    invalidateCache('product');
    invalidateCache('products');
    invalidateCache('categories');
    invalidateCache('brands');
    invalidateCache('stats');
    revalidatePath('/');
    revalidatePath('/products');

    return NextResponse.json({ _id: id, featured: nextFeatured });
  } catch (error) {
    console.error('Toggle Featured error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
