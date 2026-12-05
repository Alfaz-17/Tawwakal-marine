import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Blog } from '@/lib/models';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    await connectToDatabase();
    const blogs = await Blog.find({}).sort({ date: -1, createdAt: -1 }).lean();
    return NextResponse.json(blogs);
  } catch (error) {
    console.error('Blogs GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const body = await req.json();

    if (!body?.title?.trim()) {
      return NextResponse.json({ error: 'Article title is required' }, { status: 400 });
    }

    const blog = await Blog.create(body);
    revalidatePath('/blog');
    revalidatePath('/sitemap.xml');
    if (blog.slug) {
      revalidatePath(`/blog/${blog.slug}`);
    }

    return NextResponse.json(blog, { status: 201 });
  } catch (error: any) {
    console.error('Blogs POST error:', error);
    if (error?.name === 'ValidationError' || error?.code === 11000) {
      return NextResponse.json({ error: error.message || 'Invalid blog data' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
