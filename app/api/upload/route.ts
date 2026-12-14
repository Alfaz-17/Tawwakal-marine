import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { uploadFileToCloudinary } from '@/lib/cloudinary-server'

const MAX_ADMIN_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || 'tawwakal-automation'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (file.size === 0 || file.size > MAX_ADMIN_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'Image must be 10 MB or smaller' }, { status: 400 })
    }

    if (file.type && !ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Unsupported image format' }, { status: 400 })
    }

    const result = await uploadFileToCloudinary(file, folder, 'image')
    return NextResponse.json({
      success: true,
      url: result.url,
      public_id: result.public_id,
    })
  } catch (error: any) {
    console.error('Server upload API error:', error)
    return NextResponse.json(
      { error: error.message || 'Image upload failed' },
      { status: 500 }
    )
  }
}
