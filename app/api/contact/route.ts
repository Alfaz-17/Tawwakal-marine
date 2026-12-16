import { NextResponse, after } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Order } from '@/lib/models';
import { invalidateCache } from '@/lib/cache';
import { sendContactEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const company = body.company ? String(body.company).trim() : '';
    const name = String(body.name || company || '').trim();
    const email = String(body.email || '').trim();
    const phone = body.phone ? String(body.phone).trim() : '';
    const message = String(body.message || '').trim();

    if (!name || !(email || phone) || !message) {
      return NextResponse.json(
        { error: 'Company/name, email or contact phone, and requirement details are required' },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address' }, { status: 400 });
    }

    // Save contact enquiry to MongoDB first so leads are never lost in /admin/orders if SMTP hiccups
    await connectToDatabase();
    const saved = await Order.create({
      customerName: name,
      companyName: company || name,
      customerPhone: phone || undefined,
      customerEmail: email || undefined,
      items: [{ productTitle: 'Contact Desk General Enquiry', quantity: 1 }],
      notes: message,
      status: 'pending',
    });

    invalidateCache('orders');
    invalidateCache('stats');

    after(async () => {
      try {
        const emailResult = await sendContactEmail({
          name,
          email,
          phone,
          company,
          message,
        });
        if (!emailResult.success) {
          console.error('Contact email notification failed:', emailResult.error);
        }
      } catch (err) {
        console.error('Contact email async error:', err);
      }
    });

    return NextResponse.json({
      message: 'Enquiry saved and received',
      id: saved._id,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Contact API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
