import { NextResponse } from 'next/server';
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
      return NextResponse.json({ error: 'Company/name, email or contact phone, and requirement details are required' }, { status: 400 });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address' }, { status: 400 });
    }

    const emailResult = await sendContactEmail({
      name,
      email,
      phone,
      company,
      message,
    });

    if (!emailResult.success) {
      console.error('Failed to send contact email:', emailResult.error);
      return NextResponse.json(
        { error: 'Unable to dispatch enquiry email right now. Please contact sales@tawwakalautomation.com or call +91 6356547827.' },
        { status: 503 }
      );
    }

    return NextResponse.json({ message: 'Enquiry sent successfully' });
  } catch (error: any) {
    console.error('Contact API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
