import { randomBytes } from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getSearchConsoleConfig } from '@/lib/search-console-auth';

export async function GET() {
  if (!await getSession()) return NextResponse.redirect(new URL('/admin/login', process.env.NEXT_PUBLIC_SITE_URL || 'https://tawwakalautomation.com'));
  try {
    const { clientId, redirectUri } = getSearchConsoleConfig();
    const state = randomBytes(24).toString('hex');
    (await cookies()).set('gsc_oauth_state', state, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 600 });
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: 'https://www.googleapis.com/auth/webmasters.readonly', access_type: 'offline', prompt: 'consent', state, include_granted_scopes: 'true' }).toString();
    return NextResponse.redirect(url);
  } catch (error: any) {
    return NextResponse.redirect(new URL(`/admin/products?gscError=${encodeURIComponent(error.message || 'Search Console setup is incomplete')}`, process.env.NEXT_PUBLIC_SITE_URL || 'https://tawwakalautomation.com'));
  }
}
