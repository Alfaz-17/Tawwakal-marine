import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Order } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from 'mongoose';
import { invalidateCache } from '@/lib/cache';

const ALLOWED_STATUSES = [
  'new',
  'pending',
  'under-review',
  'supplier-verification',
  'quotation-prepared',
  'quotation-sent',
  'quoted',
  'negotiation',
  'confirmed',
  'completed',
  'won',
  'lost',
  'cancelled',
];

// Get single order
export async function GET(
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
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    await connectToDatabase();
    const order = await Order.findById(id).populate('items.product', 'title slug partNumber').lean();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Order GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Update order status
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
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    await connectToDatabase();
    const body = await req.json();

    const updatePayload: Record<string, any> = {};
    if (body.status) {
      if (!ALLOWED_STATUSES.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid order status' }, { status: 400 });
      }
      updatePayload.status = body.status;
    }
    if (typeof body.notes === 'string') {
      updatePayload.notes = body.notes;
    }

    const updatedOrder = await Order.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!updatedOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    invalidateCache('orders');
    invalidateCache('stats');

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error('Order PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Delete order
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
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    await connectToDatabase();
    const deletedOrder = await Order.findByIdAndDelete(id);

    if (!deletedOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    invalidateCache('orders');
    invalidateCache('stats');

    return NextResponse.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Order DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
