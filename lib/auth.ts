import jwt from 'jsonwebtoken';
import { cookies, headers } from 'next/headers';

function getJwtSecret(): string | null {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== 'production') {
    return 'tawwakal-local-dev-jwt-secret';
  }
  return null;
}

export function signToken(payload: any) {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error('JWT_SECRET environment variable must be configured in production.');
  }
  return jwt.sign(payload, secret, { expiresIn: '1d' });
}

export function verifyToken(token: string) {
  const secret = getJwtSecret();
  if (!secret) return null;
  try {
    return jwt.verify(token, secret);
  } catch {
    return null;
  }
}

export async function getSession() {
  let token: string | undefined;

  try {
    const cookieStore = await cookies();
    token = cookieStore.get('auth_token')?.value;
  } catch {}

  if (!token) {
    try {
      const headerList = await headers();
      const authHeader = headerList.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7).trim();
      }
    } catch {}
  }

  if (!token) return null;

  return verifyToken(token);
}
