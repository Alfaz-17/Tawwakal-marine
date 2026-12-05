import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Product, Category, Brand } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { parseMasterCatalogueCsv, CatalogueRowInput } from '@/lib/catalog/csv';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    let rows: CatalogueRowInput[] = [];
    const parseErrors: Array<{ line: number; message: string }> = [];

    if (typeof body.csv === 'string' && body.csv.trim()) {
      const parsed = parseMasterCatalogueCsv(body.csv);
      rows = parsed.rows;
      parseErrors.push(...parsed.errors);
    } else if (Array.isArray(body.rows)) {
      rows = body.rows;
    }

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'No valid product rows provided.', parseErrors },
        { status: 400 }
      );
    }

    if (rows.length > 500) {
      return NextResponse.json(
        { error: 'Maximum 500 rows per import batch. Split larger workbooks into batches.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const [categories, brands] = await Promise.all([
      Category.find({}).select('_id name slug coreCategory').lean(),
      Brand.find({}).select('_id name').lean(),
    ]);

    const categoryBySlug = new Map<string, any>();
    const categoryByName = new Map<string, any>();
    for (const c of categories as any[]) {
      if (c.slug) categoryBySlug.set(String(c.slug).toLowerCase(), c);
      if (c.name) categoryByName.set(String(c.name).toLowerCase(), c);
    }

    const brandByName = new Map<string, any>();
    for (const b of brands as any[]) {
      if (b.name) brandByName.set(String(b.name).toLowerCase(), b);
    }

    let created = 0;
    let updated = 0;
    let skipped = 0;
    const rowErrors: Array<{ row: number; title?: string; message: string }> = [];

    for (let idx = 0; idx < rows.length; idx++) {
      const row = rows[idx];
      const title = String(row.title || '').trim();
      if (!title) {
        skipped++;
        rowErrors.push({ row: idx + 1, message: 'Missing product title' });
        continue;
      }

      try {
        const catKey = String(row.categorySlug || '').trim().toLowerCase();
        const matchedCategory =
          (catKey && categoryBySlug.get(catKey)) ||
          (catKey && categoryByName.get(catKey)) ||
          null;

        const brandKey = String(row.brandName || '').trim().toLowerCase();
        const matchedBrand = brandKey ? brandByName.get(brandKey) : null;

        const partNumber = row.partNumber ? String(row.partNumber).trim() : undefined;
        const modelNumber = row.modelNumber ? String(row.modelNumber).trim() : undefined;
        const requestedSlug = row.slug ? slugify(String(row.slug)) : '';
        const baseSlug =
          requestedSlug ||
          slugify(partNumber && !title.toLowerCase().includes(partNumber.toLowerCase()) ? `${title} ${partNumber}` : title);

        const existing = partNumber
          ? await Product.findOne({ partNumber: new RegExp(`^${escapeRegex(partNumber)}$`, 'i') })
          : await Product.findOne({ slug: baseSlug });

        const allowedStatus = ['research-candidate', 'verified', 'published', 'archived'].includes(
          String(row.status || '')
        )
          ? row.status
          : 'research-candidate';

        const allowedAvailability = ['in-stock', 'on-demand', 'out-of-stock'].includes(
          String(row.availability || '')
        )
          ? row.availability
          : 'on-demand';

        const rawImage = row.image ? String(row.image).trim() : '';
        const safeImage =
          rawImage && (rawImage.startsWith('/') || rawImage.startsWith('https://'))
            ? rawImage
            : undefined;

        const payload: Record<string, any> = {
          title,
          ...(partNumber ? { partNumber } : {}),
          ...(modelNumber ? { modelNumber } : {}),
          ...(row.sku ? { sku: String(row.sku).trim() } : {}),
          ...(row.brandName ? { brandName: String(row.brandName).trim() } : {}),
          ...(matchedBrand ? { brand: matchedBrand._id } : {}),
          ...(matchedCategory ? { category: matchedCategory._id, coreCategory: matchedCategory.coreCategory } : {}),
          ...(!matchedCategory && row.coreCategory ? { coreCategory: String(row.coreCategory).trim() } : {}),
          division: row.division || 'both',
          condition: row.condition || 'used-tested',
          availability: allowedAvailability,
          ...(row.testingStatus ? { testingStatus: String(row.testingStatus).trim() } : {}),
          ...(row.warranty ? { warranty: String(row.warranty).trim() } : {}),
          ...(row.originLocation ? { originLocation: String(row.originLocation).trim() } : {}),
          ...(row.description ? { description: String(row.description).trim() } : {}),
          ...(row.metaTitle ? { metaTitle: String(row.metaTitle).trim() } : {}),
          ...(row.metaDescription ? { metaDescription: String(row.metaDescription).trim() } : {}),
          ...(row.specifications && Object.keys(row.specifications).length > 0
            ? { specifications: row.specifications }
            : {}),
          ...(row.datasheetUrl ? { datasheetUrl: String(row.datasheetUrl).trim() } : {}),
          ...(row.verificationSource ? { verificationSource: String(row.verificationSource).trim() } : {}),
          ...(Array.isArray(row.keywords) && row.keywords.length > 0 ? { keywords: row.keywords } : {}),
          ...(safeImage ? { image: safeImage } : {}),
          ...(typeof row.imageRightsConfirmed === 'boolean'
            ? { imageRightsConfirmed: row.imageRightsConfirmed }
            : {}),
          status: allowedStatus,
          ...(allowedStatus === 'verified' || allowedStatus === 'published' ? { verifiedAt: new Date() } : {}),
        };

        if (existing) {
          if (requestedSlug && requestedSlug !== existing.slug) {
            const slugTaken = await Product.findOne({
              slug: requestedSlug,
              _id: { $ne: existing._id },
            })
              .select('_id')
              .lean();
            if (!slugTaken) {
              payload.slug = requestedSlug;
            }
          }
          await Product.updateOne({ _id: existing._id }, { $set: payload });
          updated++;
        } else {
          const slugConflict = await Product.findOne({ slug: baseSlug }).select('_id').lean();
          payload.slug = slugConflict ? `${baseSlug}-${Date.now().toString(36).slice(-4)}-${idx}` : baseSlug;
          await Product.create(payload);
          created++;
        }
      } catch (err: any) {
        skipped++;
        rowErrors.push({ row: idx + 1, title, message: err?.message || 'Failed to save row' });
      }
    }

    invalidateCache('products');
    invalidateCache('product');
    revalidatePath('/products');
    revalidatePath('/sitemap.xml');
    revalidatePath('/image-sitemap.xml');

    return NextResponse.json({
      success: true,
      created,
      updated,
      skipped,
      parseErrors,
      rowErrors,
    });
  } catch (error: any) {
    console.error('Product CSV import error:', error);
    return NextResponse.json(
      { error: error?.message || 'Import failed' },
      { status: 500 }
    );
  }
}
