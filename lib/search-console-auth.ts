import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import connectToDatabase from '@/lib/db';
import { SearchConsoleConnection } from '@/lib/models';

const propertyUrl = process.env.GSC_PROPERTY_URL || 'https://tawwakalautomation.com/';
const redirectUri = process.env.GSC_REDIRECT_URI || `${process.env.NEXT_PUBLIC_SITE_URL || 'https://tawwakalautomation.com'}/api/admin/search-console/callback`;

function encryptionKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is required to protect the Search Console token.');
  return createHash('sha256').update(secret).digest();
}

export function getSearchConsoleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error('Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to connect Search Console.');
  return { clientId, clientSecret, propertyUrl, redirectUri };
}

export function encryptRefreshToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
  return `${iv.toString('base64url')}.${cipher.getAuthTag().toString('base64url')}.${encrypted.toString('base64url')}`;
}

function decryptRefreshToken(payload: string) {
  const [ivText, tagText, encryptedText] = payload.split('.');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(ivText, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(encryptedText, 'base64url')), decipher.final()]).toString('utf8');
}

export async function getSearchConsoleAccessToken() {
  await connectToDatabase();
  const connection = await SearchConsoleConnection.findOne({}).lean() as any;
  if (!connection?.encryptedRefreshToken) throw new Error('Google Search Console is not connected.');
  const { clientId, clientSecret } = getSearchConsoleConfig();
  const refreshToken = decryptRefreshToken(connection.encryptedRefreshToken);
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token' }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json();
  if (!response.ok || !data.access_token) throw new Error('Google authorization expired or was revoked. Reconnect Search Console.');
  return { accessToken: data.access_token as string, propertyUrl: connection.propertyUrl || propertyUrl };
}

export { propertyUrl, redirectUri };
