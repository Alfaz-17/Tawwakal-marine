import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { uploadFileToCloudinary } from '@/lib/cloudinary-server'

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as Blob | null
    const folder = (formData.get('folder') as string) || 'tawwakal-automation'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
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
