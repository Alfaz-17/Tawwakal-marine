import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { uploadFileToCloudinary } from '@/lib/cloudinary-server';

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const uploadAttempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const current = uploadAttempts.get(ip);
  if (!current || current.resetAt <= now) {
    uploadAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  if (current.count >= 15) return true;
  current.count += 1;
  return false;
}

export async function POST(req: Request) {
  try {
    const headerList = await headers();
    const ip = (headerList.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many file uploads. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { error: 'Invalid multipart upload request' },
        { status: 400 }
      );
    }
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No attachment file provided' }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json({ error: 'Attachment must be between 1 byte and 5 MB' }, { status: 400 });
    }

    if (!file.type || !ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only PDF, PNG, JPG, or WEBP attachments are allowed' },
        { status: 400 }
      );
    }

    const uploaded = await uploadFileToCloudinary(file, 'rfq-attachments', 'auto');

    return NextResponse.json({
      success: true,
      attachment: {
        name: file.name || 'rfq-attachment',
        url: uploaded.url,
        mimeType: file.type,
        size: file.size,
      },
    });
  } catch (error: any) {
    console.error('RFQ attachment upload error:', error);
    return NextResponse.json(
      { error: error?.message || 'Attachment upload failed' },
      { status: 500 }
    );
  }
}
