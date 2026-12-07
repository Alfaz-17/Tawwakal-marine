import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Blog } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { getCache, setCache, invalidateCache } from '@/lib/cache';

export async function GET() {
  try {
    const cacheKey = 'blogs:all';
    const cached = getCache(cacheKey);
    if (cached) {
      return NextResponse.json(cached, {
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
          'X-Cache': 'HIT',
        },
      });
    }

    await connectToDatabase();
    const blogs = await Blog.find({}).sort({ date: -1, createdAt: -1 }).lean();
    setCache(cacheKey, blogs, 180);

    return NextResponse.json(blogs, {
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
        'X-Cache': 'MISS',
      },
    });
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
    invalidateCache('blogs');
    invalidateCache('blog:');
    invalidateCache('stats');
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
