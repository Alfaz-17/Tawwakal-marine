import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/db';
import { Product, Category, Brand, Blog, Settings, User } from '@/lib/models';
import { products, categories, brands, blogs } from '@/lib/seed-data';
import { getSession } from '@/lib/auth';

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Database seeding requires an authenticated admin POST request.' },
    { status: 405 }
  );
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DESTRUCTIVE_SEED !== 'true') {
      return NextResponse.json(
        { error: 'Destructive database seed is disabled in production.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || body.confirmReset !== true) {
      return NextResponse.json(
        { error: 'Explicit confirmReset: true confirmation is required.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      Brand.deleteMany({}),
      Blog.deleteMany({}),
      Settings.deleteMany({}),
    ]);

    const createdCategories = await Category.insertMany(categories);
    const catMap = createdCategories.reduce((acc, cat) => {
      acc[cat.name] = cat._id;
      return acc;
    }, {} as Record<string, any>);

    const createdBrands = await Brand.insertMany(brands);
    const brandMap = createdBrands.reduce((acc, brand) => {
      acc[brand.name] = brand._id;
      return acc;
    }, {} as Record<string, any>);

    await Blog.insertMany(blogs);

    const productsWithRefs = products.map((p) => ({
      ...p,
      category: catMap[p.categoryName],
      brand: brandMap[p.brandName],
    }));

    await Product.insertMany(productsWithRefs);

    await Settings.create({
      autoBackgroundRemoval: false,
      applyWatermark: true,
      watermarkText: 'Tawwakal Automation',
      geminiModel: 'gemini-2.5-flash',
    });

    const initialAdminEmail = process.env.SEED_ADMIN_EMAIL;
    const initialAdminPassword = process.env.SEED_ADMIN_PASSWORD;
    if (initialAdminEmail && initialAdminPassword) {
      const exists = await User.findOne({ email: initialAdminEmail });
      if (!exists) {
        const hashedPassword = await bcrypt.hash(initialAdminPassword, 10);
        await User.create({
          name: 'Tawwakal Admin',
          email: initialAdminEmail,
          password: hashedPassword,
        });
      }
    }

    return NextResponse.json({
      message: 'Tawwakal Automation database seeded successfully',
      stats: {
        categories: createdCategories.length,
        brands: createdBrands.length,
        products: products.length,
        blogs: blogs.length,
        settings: 1,
      },
    });
  } catch (error: any) {
    console.error('Critical Seeding Error:', error);
    return NextResponse.json(
      {
        error: 'Seeding failed',
        detail: error.message,
      },
      { status: 500 }
    );
  }
}
