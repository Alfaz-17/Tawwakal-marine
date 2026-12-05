import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { StockRecord, SupplierOffer } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from 'mongoose';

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
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    await connectToDatabase();
    const [stockRecords, supplierOffers] = await Promise.all([
      StockRecord.find({ product: id }).sort({ createdAt: -1 }).lean(),
      SupplierOffer.find({ product: id }).sort({ lastCheckedAt: -1, createdAt: -1 }).lean(),
    ]);

    return NextResponse.json({ stockRecords, supplierOffers });
  } catch (error) {
    console.error('Product sourcing GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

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
    const body = await req.json();

    if (body.kind === 'stock') {
      const stock = await StockRecord.create({
        product: id,
        quantity: Math.max(0, Number(body.quantity) || 0),
        condition: body.condition || 'refurbished-tested',
        location: body.location ? String(body.location).trim() : '',
        serialNumber: body.serialNumber ? String(body.serialNumber).trim() : '',
        testingNotes: body.testingNotes ? String(body.testingNotes).trim() : '',
        verifiedAt: new Date(),
      });
      return NextResponse.json(stock, { status: 201 });
    }

    if (body.kind === 'offer') {
      if (!String(body.supplierName || '').trim()) {
        return NextResponse.json({ error: 'Supplier name is required' }, { status: 400 });
      }
      const offer = await SupplierOffer.create({
        product: id,
        supplierName: String(body.supplierName).trim(),
        supplierContact: body.supplierContact ? String(body.supplierContact).trim() : '',
        condition: body.condition || 'used-tested',
        unitCost: body.unitCost !== undefined && body.unitCost !== '' ? Math.max(0, Number(body.unitCost)) : undefined,
        currency: body.currency || 'USD',
        leadTimeDays: body.leadTimeDays !== undefined && body.leadTimeDays !== '' ? Math.max(0, Number(body.leadTimeDays)) : undefined,
        moq: Math.max(1, Number(body.moq) || 1),
        notes: body.notes ? String(body.notes).trim() : '',
        lastCheckedAt: new Date(),
      });
      return NextResponse.json(offer, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid sourcing record kind' }, { status: 400 });
  } catch (error: any) {
    console.error('Product sourcing POST error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to save sourcing record' }, { status: 400 });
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
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get('kind');
    const recordId = searchParams.get('recordId');

    if (!isValidObjectId(id) || !recordId || !isValidObjectId(recordId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    await connectToDatabase();

    if (kind === 'stock') {
      await StockRecord.findOneAndDelete({ _id: recordId, product: id });
      return NextResponse.json({ success: true });
    }

    if (kind === 'offer') {
      await SupplierOffer.findOneAndDelete({ _id: recordId, product: id });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid kind' }, { status: 400 });
  } catch (error) {
    console.error('Product sourcing DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
