import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { getSession } from '@/lib/auth';
import { SearchConsoleConnection } from '@/lib/models';
import { encryptRefreshToken, getSearchConsoleConfig } from '@/lib/search-console-auth';

export async function GET(request: NextRequest) {
  const session: any = await getSession();
  const jar = await cookies();
  const stateCookie = jar.get('gsc_oauth_state')?.value;
  const params = request.nextUrl.searchParams;
  if (!session || !params.get('code') || !stateCookie || params.get('state') !== stateCookie) {
    jar.delete('gsc_oauth_state');
    return NextResponse.redirect(new URL('/admin/products?gscError=Authorization%20was%20not%20completed', request.url));
  }
  jar.delete('gsc_oauth_state');
  try {
    const { clientId, clientSecret, redirectUri, propertyUrl } = getSearchConsoleConfig();
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: params.get('code')!, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code' }),
      signal: AbortSignal.timeout(15000),
    });
    const tokenData = await response.json();
    if (!response.ok || !tokenData.refresh_token) throw new Error('Google did not return a refresh token. Reconnect and approve offline access.');
    await connectToDatabase();
    await SearchConsoleConnection.findOneAndUpdate({}, { propertyUrl, encryptedRefreshToken: encryptRefreshToken(tokenData.refresh_token), connectedBy: String(session.email || session.userId || ''), connectedAt: new Date() }, { upsert: true, new: true, setDefaultsOnInsert: true });
    return NextResponse.redirect(new URL('/admin/products?gscConnected=1', request.url));
  } catch (error: any) {
    return NextResponse.redirect(new URL(`/admin/products?gscError=${encodeURIComponent(error.message || 'Search Console connection failed')}`, request.url));
  }
}
