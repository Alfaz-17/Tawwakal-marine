
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Product, Category, Blog, Brand, Order } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { getCache, setCache } from '@/lib/cache';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cacheKey = 'stats:dashboard';
    const cached = getCache(cacheKey);
    if (cached) {
      return NextResponse.json(cached, {
        headers: { 'Cache-Control': 'private, no-store', 'X-Cache': 'HIT' },
      });
    }

    await connectToDatabase();
    
    const [productCount, categoryCount, blogCount, brandCount, orderCount] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Blog.countDocuments(),
      Brand.countDocuments(),
      Order.countDocuments(),
    ]);

    const payload = {
      products: productCount,
      categories: categoryCount,
      blogs: blogCount,
      brands: brandCount,
      orders: orderCount,
    };

    setCache(cacheKey, payload, 60);

    return NextResponse.json(payload, {
      headers: { 'Cache-Control': 'private, no-store', 'X-Cache': 'MISS' },
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
