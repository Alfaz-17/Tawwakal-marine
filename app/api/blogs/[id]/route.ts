import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Blog } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { isValidObjectId } from 'mongoose';
import { getCache, setCache, invalidateCache } from '@/lib/cache';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cacheKey = `blog:${id}`;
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

    let blog;
    if (isValidObjectId(id)) {
      blog = await Blog.findById(id).lean();
    } else {
      blog = await Blog.findOne({ slug: id }).lean();
    }

    if (!blog) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }

    setCache(cacheKey, blog, 180);

    return NextResponse.json(blog, {
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
        'X-Cache': 'MISS',
      },
    });
  } catch (error) {
    console.error('Blog GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();
    const body = await req.json();

    const updatePayload: Record<string, any> = {};
    if (typeof body.title === 'string') updatePayload.title = body.title.trim();
    if (typeof body.excerpt === 'string') updatePayload.excerpt = body.excerpt.trim();
    if (typeof body.content === 'string') updatePayload.content = body.content;
    if (typeof body.image === 'string') updatePayload.image = body.image;
    if (typeof body.slug === 'string' && body.slug.trim()) updatePayload.slug = body.slug.trim();

    let updatedBlog;
    if (isValidObjectId(id)) {
      updatedBlog = await Blog.findByIdAndUpdate(id, updatePayload, { new: true, runValidators: true });
    } else {
      updatedBlog = await Blog.findOneAndUpdate({ slug: id }, updatePayload, { new: true, runValidators: true });
    }

    if (!updatedBlog) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }

    invalidateCache('blogs');
    invalidateCache('blog:');
    invalidateCache('stats');
    revalidatePath('/blog');
    revalidatePath(`/blog/${updatedBlog.slug || id}`);

    return NextResponse.json(updatedBlog);
  } catch (error: any) {
    console.error('Blog PUT error:', error);
    if (error?.name === 'ValidationError' || error?.code === 11000) {
      return NextResponse.json({ error: error.message || 'Validation failed' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();

    let deletedBlog;
    if (isValidObjectId(id)) {
      deletedBlog = await Blog.findByIdAndDelete(id);
    } else {
      deletedBlog = await Blog.findOneAndDelete({ slug: id });
    }

    if (!deletedBlog) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }

    invalidateCache('blogs');
    invalidateCache('blog:');
    invalidateCache('stats');
    revalidatePath('/blog');
    revalidatePath(`/blog/${deletedBlog.slug || id}`);

    return NextResponse.json({ message: 'Blog post deleted successfully' });
  } catch (error) {
    console.error('Blog DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
