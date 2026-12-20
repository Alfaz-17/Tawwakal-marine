import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import connectToDatabase from '@/lib/db';
import { SearchConsoleConnection } from '@/lib/models';
import { propertyUrl } from '@/lib/search-console-auth';

export async function GET() {
  if (!await getSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    await connectToDatabase();
    const connection = await SearchConsoleConnection.findOne({}).select('propertyUrl connectedAt').lean() as any;
    return NextResponse.json({ connected: Boolean(connection), propertyUrl: connection?.propertyUrl || propertyUrl, connectedAt: connection?.connectedAt || null, configurationReady: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) });
  } catch {
    return NextResponse.json({ error: 'Could not read Search Console connection.' }, { status: 500 });
  }
}
