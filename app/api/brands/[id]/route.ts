import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Brand } from '@/lib/models';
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
      return NextResponse.json({ error: 'Invalid brand ID' }, { status: 400 });
    }

    await connectToDatabase();
    const body = await req.json();

    const updatePayload: Record<string, any> = {};
    if (typeof body.name === 'string' && body.name.trim()) updatePayload.name = body.name.trim();
    if (typeof body.logo === 'string') updatePayload.logo = body.logo;
    if (typeof body.description === 'string') updatePayload.description = body.description;

    const updatedBrand = await Brand.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!updatedBrand) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }

    invalidateCache('brands');
    invalidateCache('stats');
    revalidatePath('/');
    revalidatePath('/brands');

    return NextResponse.json(updatedBrand);
  } catch (error: any) {
    console.error('Brand PUT error:', error);
    if (error?.name === 'ValidationError') {
      return NextResponse.json({ error: error.message }, { status: 400 });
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
      return NextResponse.json({ error: 'Invalid brand ID' }, { status: 400 });
    }

    await connectToDatabase();
    const deletedBrand = await Brand.findByIdAndDelete(id);

    if (!deletedBrand) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }

    invalidateCache('brands');
    invalidateCache('stats');
    revalidatePath('/');
    revalidatePath('/brands');

    return NextResponse.json({ message: 'Brand deleted successfully' });
  } catch (error) {
    console.error('Brand DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
