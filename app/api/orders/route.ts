import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Order } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { sendInquiryEmail } from '@/lib/email';
import { isValidObjectId } from 'mongoose';

// Create new order / RFQ (public)
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const customerName = String(body.customerName || '').trim();
    const customerPhone = String(body.customerPhone || '').trim();
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : '';
    const notes = body.notes ? String(body.notes).trim() : '';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || rawItems.length === 0) {
      return NextResponse.json(
        { error: 'Customer name, phone, and at least one item are required' },
        { status: 400 }
      );
    }

    if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json(
        { error: 'Please provide a valid business email address' },
        { status: 400 }
      );
    }

    const normalizedItems = rawItems.map((item: any) => ({
      ...(item.product && isValidObjectId(item.product) ? { product: item.product } : {}),
      productTitle: String(item.productTitle || 'Equipment Enquiry').trim(),
      partNumber: item.partNumber ? String(item.partNumber).trim() : undefined,
      quantity: Math.max(1, parseInt(String(item.quantity || '1'), 10) || 1),
    }));

    const order = await Order.create({
      customerName,
      customerPhone,
      customerEmail: customerEmail || undefined,
      companyName: body.companyName ? String(body.companyName).trim() : undefined,
      vesselName: body.vesselName ? String(body.vesselName).trim() : undefined,
      imoNumber: body.imoNumber ? String(body.imoNumber).trim() : undefined,
      deliveryPort: body.deliveryPort ? String(body.deliveryPort).trim() : undefined,
      items: normalizedItems,
      notes,
      status: 'pending',
    });

    // Send notification email without failing DB persistence if SMTP is slow/unavailable
    try {
      const productTitle = normalizedItems[0]?.productTitle || 'Unknown Product';
      const quantity = normalizedItems[0]?.quantity || 1;

      await sendInquiryEmail({
        customerName,
        customerPhone,
        customerEmail,
        productTitle,
        quantity,
        notes,
      });
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
    }

    return NextResponse.json(order, { status: 201 });
  } catch (error: any) {
    console.error('Order POST error:', error);
    if (error?.name === 'ValidationError') {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Get all orders (admin only)
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const orders = await Order.find()
      .populate('items.product', 'title slug partNumber')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Orders GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
