import { NextResponse } from 'next/server';
import { uploadFileToCloudinary } from '@/lib/cloudinary-server';

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No attachment file provided' }, { status: 400 });
    }

    if (file.size > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json({ error: 'Attachment must be 5 MB or smaller' }, { status: 400 });
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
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
        mimeType: file.type || 'application/octet-stream',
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
