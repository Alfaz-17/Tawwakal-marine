import { isValidObjectId } from 'mongoose';

export const DEFAULT_PRODUCT_WARRANTY = '29 days';
export const DEFAULT_PRODUCT_IMAGE = '/product-placeholder.webp';

export function slugifyProductTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface ProductValidationResult {
  valid: boolean;
  error?: string;
  data: Record<string, any>;
}

/**
 * Validates and normalizes product payloads for create/update APIs.
 * Only `title` (Product Name) and `category` (Category selection) are required;
 * all other product fields are optional.
 */
export function validateAndNormalizeProductPayload(
  rawBody: Record<string, any>,
  mode: 'create' | 'update'
): ProductValidationResult {
  const body: Record<string, any> = { ...(rawBody || {}) };

  if (mode === 'create' || body.title !== undefined) {
    const cleanTitle = typeof body.title === 'string' ? body.title.trim() : '';
    if (!cleanTitle) {
      return { valid: false, error: 'Product name is required', data: body };
    }
    body.title = cleanTitle;
  }

  if (mode === 'create' || body.category !== undefined) {
    const rawCat = body.category;
    const catId = typeof rawCat === 'object' && rawCat !== null ? rawCat._id : rawCat;
    if (!catId || !isValidObjectId(String(catId))) {
      return { valid: false, error: 'Category selection is required', data: body };
    }
    body.category = String(catId);
  }

  // Trim optional string fields cleanly
  const optionalStringFields = [
    'partNumber',
    'modelNumber',
    'sku',
    'brandName',
    'coreCategory',
    'datasheetUrl',
    'verificationSource',
    'metaTitle',
    'metaDescription',
    'focusKeyword',
    'summary',
    'description',
    'image',
    'testingStatus',
    'warranty',
    'originLocation',
  ];

  for (const field of optionalStringFields) {
    if (typeof body[field] === 'string') {
      body[field] = body[field].trim();
    }
  }

  if (Array.isArray(body.altPartNumbers) && !Array.isArray(body.alternatePartNumbers)) {
    body.alternatePartNumbers = body.altPartNumbers;
  } else if (Array.isArray(body.alternatePartNumbers) && !Array.isArray(body.altPartNumbers)) {
    body.altPartNumbers = body.alternatePartNumbers;
  }

  if (Array.isArray(body.images)) {
    body.images = body.images
      .map((img: unknown) => (typeof img === 'string' ? img.trim() : ''))
      .filter(Boolean);
  }

  if (body.brandName === '' && body.brand === undefined) {
    body.brand = null;
  }

  if (mode === 'create') {
    body.warranty = body.warranty || DEFAULT_PRODUCT_WARRANTY;
    if (!body.image) {
      body.image = DEFAULT_PRODUCT_IMAGE;
    }
  } else {
    if (body.warranty === '') {
      body.warranty = DEFAULT_PRODUCT_WARRANTY;
    }
    if (body.image === '') {
      body.image = DEFAULT_PRODUCT_IMAGE;
    }
  }

  if (typeof body.slug === 'string') {
    const trimmedSlug = body.slug.trim();
    if (!trimmedSlug) {
      delete body.slug;
    } else {
      body.slug = slugifyProductTitle(trimmedSlug) || undefined;
      if (!body.slug) delete body.slug;
    }
  }

  return { valid: true, data: body };
}
