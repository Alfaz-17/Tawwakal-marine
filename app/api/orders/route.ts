import { NextResponse, after } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Order } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { sendInquiryEmail } from '@/lib/email';
import { isValidObjectId } from 'mongoose';
import { getCache, setCache, invalidateCache } from '@/lib/cache';

// Create new order / RFQ (public)
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const rawCompany = body.companyName ? String(body.companyName).trim() : '';
    const customerName = String(body.customerName || rawCompany || '').trim();
    const customerPhone = body.customerPhone ? String(body.customerPhone).trim() : '';
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : '';
    const notes = body.notes ? String(body.notes).trim() : '';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !(customerPhone || customerEmail) || rawItems.length === 0) {
      return NextResponse.json(
        { error: 'Company or buyer name, email or contact phone, and product selection are required' },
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
      modelNumber: item.modelNumber ? String(item.modelNumber).trim() : undefined,
      preferredCondition: item.preferredCondition ? String(item.preferredCondition).trim() : undefined,
      quantity: Math.max(1, parseInt(String(item.quantity || '1'), 10) || 1),
    }));

    const normalizedAttachments = Array.isArray(body.attachments)
      ? body.attachments
          .filter((a: any) => a && typeof a.url === 'string' && a.url.startsWith('http'))
          .slice(0, 5)
          .map((a: any) => ({
            name: String(a.name || 'attachment').trim(),
            url: String(a.url).trim(),
            mimeType: a.mimeType ? String(a.mimeType) : undefined,
            size: typeof a.size === 'number' ? a.size : undefined,
          }))
      : [];

    const order = await Order.create({
      customerName,
      customerPhone,
      customerEmail: customerEmail || undefined,
      companyName: body.companyName ? String(body.companyName).trim() : undefined,
      vesselName: body.vesselName ? String(body.vesselName).trim() : undefined,
      imoNumber: body.imoNumber ? String(body.imoNumber).trim() : undefined,
      deliveryCountry: body.deliveryCountry ? String(body.deliveryCountry).trim() : undefined,
      deliveryPort: body.deliveryPort ? String(body.deliveryPort).trim() : undefined,
      requiredDate: body.requiredDate ? String(body.requiredDate).trim() : undefined,
      items: normalizedItems,
      attachments: normalizedAttachments,
      notes,
      status: 'pending',
    });

    invalidateCache('orders');
    invalidateCache('stats');

    // Send notification email asynchronously after response so RFQ submits immediately
    after(async () => {
      try {
        const firstItem = normalizedItems[0];
        const productTitle = firstItem?.productTitle || 'Unknown Product';
        const quantity = firstItem?.quantity || 1;

        const emailResult = await sendInquiryEmail({
          customerName,
          customerPhone,
          customerEmail,
          productTitle,
          partNumber: firstItem?.partNumber,
          modelNumber: firstItem?.modelNumber,
          preferredCondition: firstItem?.preferredCondition,
          deliveryCountry: body.deliveryCountry ? String(body.deliveryCountry).trim() : undefined,
          deliveryPort: body.deliveryPort ? String(body.deliveryPort).trim() : undefined,
          requiredDate: body.requiredDate ? String(body.requiredDate).trim() : undefined,
          attachments: normalizedAttachments,
          quantity,
          notes,
        });
        if (!emailResult?.success) {
          console.error('Order notification email failed:', emailResult?.error);
        }
      } catch (emailError) {
        console.error('Failed to send notification email:', emailError);
      }
    });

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

    const cacheKey = 'orders:all';
    const cached = getCache(cacheKey);
    if (cached) {
      return NextResponse.json(cached, {
        headers: { 'Cache-Control': 'private, no-store', 'X-Cache': 'HIT' },
      });
    }

    await connectToDatabase();
    const orders = await Order.find()
      .populate('items.product', 'title slug partNumber')
      .sort({ createdAt: -1 })
      .lean();

    setCache(cacheKey, orders, 60);

    return NextResponse.json(orders, {
      headers: { 'Cache-Control': 'private, no-store', 'X-Cache': 'MISS' },
    });
  } catch (error) {
    console.error('Orders GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
