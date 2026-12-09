export const SITE_URL = 'https://tawwakalautomation.com';

export const PUBLISHED_PRODUCT_FILTER = {
  $or: [{ status: 'published' }, { status: { $exists: false } }],
};

export function formatProductCondition(condition?: string): string {
  switch (condition) {
    case 'new-unused':
      return 'New / Unused';
    case 'new':
    case 'brand-new-sealed':
      return 'Brand New (Sealed)';
    case 'new-open-box':
      return 'New Surplus (Open Box)';
    case 'refurbished':
    case 'refurbished-tested':
      return 'Refurbished & Tested';
    case 'reconditioned':
      return 'Reconditioned';
    default:
      return 'Used / Tested';
  }
}

export function formatProductAvailability(availability?: string): string {
  switch (availability) {
    case 'out-of-stock':
      return 'Lead Time on Request';
    case 'on-demand':
      return 'Available on Order';
    default:
      return 'Available for Dispatch';
  }
}

export function getProductCanonicalUrl(product: any, fallbackSlug?: string): string {
  const slugOrId = product?.slug || fallbackSlug || product?._id || '';
  return `${SITE_URL}/product/${slugOrId}`;
}

export function isProductPublished(product: any): boolean {
  if (!product) return false;
  return !product.status || product.status === 'published';
}

/**
 * Only allow indexing when the product is published and has either a clear
 * part/model identifier or enough unique descriptive content to avoid thin pages.
 */
export function isProductIndexable(product: any): boolean {
  if (!isProductPublished(product)) return false;

  const title = String(product.title || '').trim();
  if (!title) return false;

  const hasIdentifier = Boolean(
    String(product.partNumber || '').trim() ||
    String(product.modelNumber || '').trim() ||
    String(product.sku || '').trim()
  );
  const descriptionLength = String(product.description || '').trim().length;
  const specCount = product.specifications && typeof product.specifications === 'object'
    ? Object.keys(product.specifications).length
    : 0;

  return hasIdentifier || descriptionLength >= 40 || specCount > 0;
}

export function buildProductSeoTitle(product: any): string | { absolute: string } {
  if (product?.metaTitle && String(product.metaTitle).trim()) {
    const customTitle = String(product.metaTitle).trim();
    if (/tawwakal/i.test(customTitle)) {
      return { absolute: customTitle };
    }
    return customTitle;
  }

  const title = String(product?.title || '').trim();
  const brandName = String(product?.brandName || product?.brand?.name || '').trim();
  const partNumber = String(product?.partNumber || product?.modelNumber || product?.sku || '').trim();

  const parts: string[] = [];
  if (partNumber && !title.toLowerCase().includes(partNumber.toLowerCase())) {
    parts.push(partNumber);
  }
  parts.push(title);
  if (brandName && !title.toLowerCase().includes(brandName.toLowerCase())) {
    parts.push(brandName);
  }

  // Root layout template appends `| Tawwakal Marine & Automation`
  return parts.join(' - ');
}

export function buildProductMetaDescription(product: any): string {
  if (product?.metaDescription && String(product.metaDescription).trim()) {
    const custom = String(product.metaDescription).trim();
    return custom.length > 160 ? `${custom.slice(0, 157)}...` : custom;
  }

  const title = String(product?.title || '').trim();
  const brandName = String(product?.brandName || product?.brand?.name || '').trim();
  const partNumber = String(product?.partNumber || product?.modelNumber || product?.sku || '').trim();
  const conditionLabel = formatProductCondition(product?.condition);
  const rawDescription = String(product?.description || '').trim();

  if (rawDescription.length >= 60) {
    const prefix = partNumber && !rawDescription.toLowerCase().includes(partNumber.toLowerCase())
      ? `${partNumber} - `
      : '';
    const combined = `${prefix}${rawDescription}`;
    return combined.length > 158 ? `${combined.slice(0, 155)}...` : combined;
  }

  const idText = partNumber ? ` (Part #${partNumber})` : '';
  const brandText = brandName ? ` by ${brandName}` : '';
  const summary = `${title}${brandText}${idText} - ${conditionLabel}. Request a B2B quotation and availability check from Tawwakal Marine & Automation.`;
  return summary.length > 160 ? `${summary.slice(0, 157)}...` : summary;
}

export type ProductFaqItem = {
  question: string;
  answer: string;
};

export function buildProductFaqs(product: any): ProductFaqItem[] {
  if (!product) return [];

  const faqs: ProductFaqItem[] = [];

  if (Array.isArray(product.questions)) {
    for (const q of product.questions) {
      if (q?.question && q?.answer) {
        faqs.push({
          question: String(q.question).trim(),
          answer: String(q.answer).trim(),
        });
      }
    }
  }

  const title = String(product.title || '').trim();
  const partNumber = String(product.partNumber || product.sku || '').trim();
  const modelNumber = String(product.modelNumber || '').trim();
  const brandName = String(product.brandName || product.brand?.name || '').trim();
  const categoryName = String(product.category?.name || '').trim();
  const identifier = partNumber || modelNumber || title;

  if (partNumber || modelNumber || brandName) {
    const details: string[] = [];
    if (brandName) details.push(`Manufacturer: ${brandName}`);
    if (partNumber) details.push(`Part Number: ${partNumber}`);
    if (modelNumber && modelNumber !== partNumber) details.push(`Model: ${modelNumber}`);
    if (categoryName) details.push(`Category: ${categoryName}`);

    faqs.push({
      question: `What are the exact identification details for ${title}?`,
      answer: `${title} is listed with ${details.join(', ')}. Please verify the exact part code against your equipment nameplate or manual before ordering.`,
    });
  }

  const conditionLabel = formatProductCondition(product.condition);
  const testingStatus = String(product.testingStatus || '').trim();
  const warranty = String(product.warranty || '').trim();
  const conditionParts = [`Condition: ${conditionLabel}`];
  if (testingStatus) conditionParts.push(`Testing: ${testingStatus}`);
  if (warranty) conditionParts.push(`Warranty terms: ${warranty}`);

  faqs.push({
    question: `What condition and inspection information applies to ${identifier}?`,
    answer:
      product.condition === 'new-unused'
        ? `${conditionParts.join('. ')}. Supplied in New / Unused condition by Tawwakal Marine & Automation (marine and industrial automation stockist and supplier). Not represented as refurbished, bench-tested, or factory-sealed unless explicitly documented on your quote. Unedited chassis and nameplate photos are available upon enquiry prior to order confirmation.`
        : `${conditionParts.join('. ')}. Full technical confirmation and unit photographs can be provided alongside your quotation.`,
  });

  faqs.push({
    question: `Can I order individual pieces or bulk quantities of ${identifier}?`,
    answer: `Both single-piece spares and multi-unit or bulk lot enquiries are supported. Submit your required quantity and delivery port in the quotation form on this page, or contact sales@tawwakalautomation.com / +91 6356547827 for current pricing and dispatch lead time.`,
  });

  return faqs;
}
