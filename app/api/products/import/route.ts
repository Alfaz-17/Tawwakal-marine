import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/db';
import { Product, Category, Brand } from '@/lib/models';
import { findOrCreateBrand, findOrCreateCategory } from '@/lib/catalog/linked-records';
import { getSession } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { parseMasterCatalogueCsv, CatalogueRowInput } from '@/lib/catalog/csv';
import { DEFAULT_PRODUCT_WARRANTY, normalizeProductSlug } from '@/lib/seo/product-seo';
import { PRODUCT_PLACEHOLDER_IMAGE } from '@/lib/product-image';
import {
  isDisallowedOtherLabel,
  NON_AUTOMATION_CATEGORY_SLUGS,
  normalizeCoreCategory,
  normalizeSlugToken,
  resolveAutomationClassification,
} from '@/lib/catalog/taxonomy';

function slugify(value: string): string {
  return normalizeProductSlug(value);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface ImportOptions {
  overrideCoreCategory?: string;
  overrideCategorySlug?: string;
  excludeNonAutomation?: boolean;
  allowedSectors?: string[];
  categoryMappings?: Record<string, { coreCategory?: string; categorySlug?: string; skip?: boolean }>;
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const options: ImportOptions = body.options && typeof body.options === 'object' ? body.options : {};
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
      Category.find({}).select('_id name slug coreCategory division').lean(),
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

    const allowedSectorSet = Array.isArray(options.allowedSectors) && options.allowedSectors.length > 0
      ? new Set(options.allowedSectors.map(s => normalizeCoreCategory(s)).filter(Boolean))
      : null;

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
        const rawCatInput = String(row.categorySlug || '').trim();
        const mappingKey = rawCatInput.toLowerCase() || '__unassigned__';
        const customMap = options.categoryMappings?.[mappingKey] || options.categoryMappings?.[rawCatInput];

        if (customMap?.skip) {
          skipped++;
          continue;
        }

        const effectiveCatRaw =
          String(customMap?.categorySlug || options.overrideCategorySlug || rawCatInput).trim();
        const catKey = effectiveCatRaw.toLowerCase();
        const catToken = normalizeSlugToken(effectiveCatRaw);

        if (isDisallowedOtherLabel(effectiveCatRaw)) {
          skipped++;
          rowErrors.push({
            row: idx + 1,
            title,
            message: `Disallowed category "${effectiveCatRaw}" ("Other" is removed — choose Marine Automation, Industrial Automation, or Marine & Industrial Automation).`,
          });
          continue;
        }

        if (options.excludeNonAutomation && NON_AUTOMATION_CATEGORY_SLUGS.has(catToken)) {
          skipped++;
          rowErrors.push({
            row: idx + 1,
            title,
            message: `Excluded non-automation category "${effectiveCatRaw}".`,
          });
          continue;
        }

        let matchedCategory =
          (catKey && categoryBySlug.get(catKey)) ||
          (catToken && categoryBySlug.get(catToken)) ||
          (catKey && categoryByName.get(catKey)) ||
          null;

        const classification = resolveAutomationClassification({
          coreCategory: customMap?.coreCategory || options.overrideCoreCategory || row.coreCategory,
          division: customMap?.coreCategory || options.overrideCoreCategory ? undefined : row.division,
          categoryCoreCategory: matchedCategory?.coreCategory,
        });

        if (classification.error || !classification.coreCategory || !classification.division) {
          skipped++;
          rowErrors.push({
            row: idx + 1,
            title,
            message: classification.error || 'Missing valid Marine/Industrial automation classification.',
          });
          continue;
        }

        if (allowedSectorSet && !allowedSectorSet.has(classification.coreCategory)) {
          skipped++;
          continue;
        }

        const brandKey = String(row.brandName || '').trim().toLowerCase();
        const matchedBrand = brandKey ? (brandByName.get(brandKey) || await findOrCreateBrand(String(row.brandName))) : null;
        if (matchedBrand) brandByName.set(brandKey, matchedBrand);
        if (!matchedCategory && effectiveCatRaw) {
          matchedCategory = await findOrCreateCategory(effectiveCatRaw, {
            coreCategory: classification.coreCategory,
            division: classification.division === 'marine-automation' ? 'marine' : classification.division === 'industrial-automation' ? 'industrial' : 'both',
          });
          if (matchedCategory) {
            categoryBySlug.set(String(matchedCategory.slug).toLowerCase(), matchedCategory);
            categoryByName.set(String(matchedCategory.name).toLowerCase(), matchedCategory);
          }
        }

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
          : 'published';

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

        const safeImages = Array.isArray(row.images)
          ? row.images
              .map((img) => String(img || '').trim())
              .filter((img) => img.startsWith('/') || img.startsWith('https://'))
          : [];

        const cleanFaq = Array.isArray(row.faq)
          ? row.faq
              .map((item: any) => ({
                question: String(item?.question ?? item?.q ?? '').trim(),
                answer: String(item?.answer ?? item?.a ?? '').trim(),
              }))
              .filter((item) => item.question && item.answer)
          : [];

        const cleanAltParts = Array.isArray(row.altPartNumbers)
          ? row.altPartNumbers.map((x) => String(x || '').trim()).filter(Boolean)
          : [];

        const payload: Record<string, any> = {
          title,
          ...(partNumber ? { partNumber } : {}),
          ...(modelNumber ? { modelNumber } : {}),
          ...(row.sku ? { sku: String(row.sku).trim() } : {}),
          ...(row.gtin ? { gtin: String(row.gtin).trim() } : {}),
          ...(cleanAltParts.length > 0 ? { altPartNumbers: cleanAltParts, alternatePartNumbers: cleanAltParts } : {}),
          ...(row.brandName ? { brandName: String(row.brandName).trim() } : {}),
          ...(matchedBrand ? { brand: matchedBrand._id } : {}),
          ...(matchedCategory ? { category: matchedCategory._id } : {}),
          coreCategory: classification.coreCategory,
          division: classification.division,
          condition: row.condition || 'used-tested',
          availability: allowedAvailability,
          ...(row.testingStatus ? { testingStatus: String(row.testingStatus).trim() } : {}),
          ...(row.testMethod ? { testMethod: String(row.testMethod).trim() } : {}),
          ...(row.warranty
            ? { warranty: String(row.warranty).trim() }
            : !existing || !existing.warranty
              ? { warranty: DEFAULT_PRODUCT_WARRANTY }
              : {}),
          ...(row.leadTime ? { leadTime: String(row.leadTime).trim() } : {}),
          ...(row.originLocation ? { originLocation: String(row.originLocation).trim() } : {}),
          ...(row.countryOfOrigin ? { countryOfOrigin: String(row.countryOfOrigin).trim() } : {}),
          ...(row.hardwareRevision ? { hardwareRevision: String(row.hardwareRevision).trim() } : {}),
          ...(row.firmwareRevision ? { firmwareRevision: String(row.firmwareRevision).trim() } : {}),
          ...(row.weight ? { weight: String(row.weight).trim() } : {}),
          ...(row.dimensions ? { dimensions: String(row.dimensions).trim() } : {}),
          ...(row.focusKeyword ? { focusKeyword: String(row.focusKeyword).trim() } : {}),
          ...(Array.isArray(row.secondaryKeywords) && row.secondaryKeywords.length > 0
            ? { secondaryKeywords: row.secondaryKeywords.map((x) => String(x || '').trim()).filter(Boolean) }
            : {}),
          ...(row.metaTitle ? { metaTitle: String(row.metaTitle).trim() } : {}),
          ...(row.metaDescription ? { metaDescription: String(row.metaDescription).trim() } : {}),
          ...(row.summary ? { summary: String(row.summary).trim() } : {}),
          ...(row.description ? { description: String(row.description).trim() } : {}),
          ...(row.specifications && Object.keys(row.specifications).length > 0
            ? { specifications: row.specifications }
            : {}),
          ...(cleanFaq.length > 0 ? { faq: cleanFaq } : {}),
          ...(Array.isArray(row.approvals) && row.approvals.length > 0
            ? { approvals: row.approvals.map((x) => String(x || '').trim()).filter(Boolean) }
            : {}),
          ...(Array.isArray(row.replaces) && row.replaces.length > 0
            ? { replaces: row.replaces.map((x) => String(x || '').trim()).filter(Boolean) }
            : {}),
          ...(Array.isArray(row.successorParts) && row.successorParts.length > 0
            ? { successorParts: row.successorParts.map((x) => String(x || '').trim()).filter(Boolean) }
            : {}),
          ...(row.datasheetUrl ? { datasheetUrl: String(row.datasheetUrl).trim() } : {}),
          ...(row.verificationSource ? { verificationSource: String(row.verificationSource).trim() } : {}),
          ...(Array.isArray(row.keywords) && row.keywords.length > 0 ? { keywords: row.keywords } : {}),
          ...(safeImage
            ? { image: safeImage }
            : !existing || !existing.image
              ? { image: PRODUCT_PLACEHOLDER_IMAGE }
              : {}),
          ...(safeImages.length > 0 ? { images: safeImages } : {}),
          ...(Array.isArray(row.imageAlts) && row.imageAlts.length > 0
            ? { imageAlts: row.imageAlts.map((x) => String(x || '').trim()).filter(Boolean) }
            : {}),
          ...(typeof row.imageRightsConfirmed === 'boolean'
            ? { imageRightsConfirmed: row.imageRightsConfirmed }
            : {}),
          ...(typeof row.seoApproved === 'boolean' ? { seoApproved: row.seoApproved } : {}),
          ...(row.seoApproved === true || (row.metaTitle && row.metaDescription)
            ? { seoLastUpdated: new Date() }
            : {}),
          status: allowedStatus,
          ...(allowedStatus === 'verified' || allowedStatus === 'published' ? { verifiedAt: new Date() } : {}),
        };

        if (existing) {
          // Preserve live published/verified status, in-stock availability, and verified image flags
          // if an imported research-candidate row matches an already-curated product by partNumber/slug.
          if (
            (existing.status === 'published' || existing.status === 'verified') &&
            allowedStatus === 'research-candidate'
          ) {
            payload.status = existing.status;
            if (!payload.verifiedAt && existing.verifiedAt) {
              payload.verifiedAt = existing.verifiedAt;
            }
          }
          if (
            existing.availability === 'in-stock' &&
            allowedAvailability === 'on-demand' &&
            allowedStatus === 'research-candidate'
          ) {
            payload.availability = existing.availability;
          }
          if (
            existing.imageRightsConfirmed === true &&
            !safeImage &&
            payload.imageRightsConfirmed === false
          ) {
            delete payload.imageRightsConfirmed;
          }
          if (existing.seoApproved === true && payload.seoApproved === false) {
            delete payload.seoApproved;
          }
          // Keep existing live URL slug intact for already-published products to protect Google rankings.
          if (requestedSlug && (!existing.slug || (existing.status !== 'published' && requestedSlug !== existing.slug))) {
            const slugTaken = await Product.findOne({
              slug: requestedSlug,
              _id: { $ne: existing._id },
            })
              .select('_id')
              .lean();
            if (!slugTaken) {
              payload.slug = requestedSlug;
              if (existing.slug && existing.slug !== requestedSlug) {
                const prevList: string[] = Array.isArray(existing.previousSlugs) ? existing.previousSlugs : [];
                payload.previousSlugs = Array.from(
                  new Set([...prevList, existing.slug, String(existing.slug).toLowerCase()])
                ).filter((s) => Boolean(s) && s !== requestedSlug);
              }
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
    invalidateCache('categories');
    invalidateCache('brands');
    invalidateCache('stats');
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/products/[category]', 'page');
    revalidatePath('/brands');
    revalidatePath('/brand/[brandName]', 'page');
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
