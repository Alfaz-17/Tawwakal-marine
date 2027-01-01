export const SITE_URL = 'https://tawwakalautomation.com';

export const SITE_CONTENT_UPDATED_ISO = '2026-12-22';
export const SITE_CONTENT_UPDATED_LABEL = 'December 22, 2026';

export function formatSeoDisplayDate(rawDate?: unknown): { iso: string; label: string } {
  if (rawDate) {
    const parsed = new Date(rawDate as any);
    if (!Number.isNaN(parsed.getTime())) {
      const iso = parsed.toISOString().split('T')[0];
      const label = parsed.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      });
      return { iso, label };
    }
  }
  return { iso: SITE_CONTENT_UPDATED_ISO, label: SITE_CONTENT_UPDATED_LABEL };
}

export const DEFAULT_PRODUCT_WARRANTY = '29 days';

export function resolveProductWarranty(warranty?: unknown): string {
  const clean = typeof warranty === 'string' ? warranty.trim() : '';
  return clean || DEFAULT_PRODUCT_WARRANTY;
}

export const PUBLISHED_PRODUCT_FILTER = {
  $or: [{ status: 'published' }, { status: { $exists: false } }],
};

const INVALID_IMAGE_VALUES: Array<string | null> = [
  '',
  null,
  'null',
  'undefined',
  'none',
  'n/a',
  'N/A',
  'na',
  'NA',
  '-',
  '/placeholder.svg',
  'placeholder.svg',
  '/placeholder.jpg',
  'placeholder.jpg',
  '/placeholder.png',
  'placeholder.png',
  '/product-placeholder.png',
  'product-placeholder.png',
  '/product-placeholder.webp',
  'product-placeholder.webp',
];

const INVALID_IMAGE_STRING_VALUES: string[] = INVALID_IMAGE_VALUES.filter(
  (value): value is string => typeof value === 'string'
);

const INVALID_IMAGE_SET = new Set(
  INVALID_IMAGE_STRING_VALUES.map((v) => v.toLowerCase())
);

export const PRODUCT_WITH_IMAGE_FILTER = {
  $or: [
    {
      image: {
        $exists: true,
        $nin: INVALID_IMAGE_VALUES,
        $not: /^\/categories\//i,
      },
    },
    {
      images: {
        $elemMatch: {
          $type: 'string',
          $nin: INVALID_IMAGE_STRING_VALUES,
          $not: /^\/categories\//i,
        },
      },
    },
  ],
};

export const STOREFRONT_PRODUCT_FILTER = PUBLISHED_PRODUCT_FILTER;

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
  if (typeof product?.canonicalOverride === 'string' && /^https:\/\//i.test(product.canonicalOverride.trim())) {
    return product.canonicalOverride.trim();
  }
  const slugOrId = product?.slug || fallbackSlug || product?._id || '';
  return `${SITE_URL}/product/${slugOrId}`;
}

export function isProductPublished(product: any): boolean {
  if (!product) return false;
  return !product.status || product.status === 'published';
}

function isValidImageCandidate(src: unknown): boolean {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (INVALID_IMAGE_SET.has(lower) || lower.startsWith('/categories/')) {
    return false;
  }
  return (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('data:image/') ||
    lower.startsWith('blob:') ||
    trimmed.startsWith('/')
  );
}

export function hasRealProductImage(product: any): boolean {
  if (!product) return false;
  if (isValidImageCandidate(product.image)) return true;
  if (Array.isArray(product.images)) {
    return product.images.some((img: unknown) => isValidImageCandidate(img));
  }
  return false;
}

/**
 * Only allow indexing when the product is published and has either a clear
 * part/model identifier or enough unique descriptive content to avoid thin pages.
 */
export function isProductIndexable(product: any): boolean {
  if (product?.noindex === true) return false;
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

export interface ProductSeoReadinessCheck {
  id: string;
  label: string;
  pass: boolean;
  hint: string;
}

export interface ProductSeoReadiness {
  score: number;
  maxScore: number;
  checks: ProductSeoReadinessCheck[];
  missingLabels: string[];
  published: boolean;
  imageReady: boolean;
  approvedMeta: boolean;
  crawlReady: boolean;
  schemaType: string;
}

export const LEGACY_SLUG_PART_HINTS: Record<string, string> = {
  lenzee82ev75_14c040: 'E82EV751_4C040',
  messungms60tpe: 'MS-60T-PE',
  'messung-ms100tpe-smart-touch-hmi': 'MS-100T-PE',
  schneiderlogiccontroller: 'TM251MESE',
  siemenssimaticdp: '6ES7 972-0AA01-0XA0',
  'siemens-6es7-972-0aa01-0xa0-profibus-repeater': '6ES7 972-0AA01-0XA0',
  schneidermotorcontroller: 'LTMR08PFM',
  'schneider-ltmr08pfm-tesys-t-motor-controller': 'LTMR08PFM',
  allenbradleysoftstarter: '150-C3NBD',
  'allen-bradley-150-c3nbd-smc-3-soft-starter': '150-C3NBD',
};

export function normalizeProductSlug(value?: unknown): string {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isProductSlugCanonical(product: any): boolean {
  const slug = String(product?.slug || '').trim();
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  const pnToken = normalizeProductSlug(product?.partNumber);
  if (pnToken && !slug.includes(pnToken)) return false;
  const title = String(product?.title || '').trim();
  if (/\s/.test(title) && !slug.includes('-')) return false;
  return true;
}

export function buildCanonicalProductSlug(product: any): string {
  const brand = String(product?.brandName || product?.brand?.name || '').trim();
  const partNumber = String(product?.partNumber || '').trim();
  const title = String(product?.title || '').trim();
  const parts: string[] = [];
  if (brand && !title.toLowerCase().includes(brand.toLowerCase())) {
    parts.push(brand);
  }
  if (partNumber && !title.toLowerCase().includes(partNumber.toLowerCase())) {
    parts.push(partNumber);
  }
  if (title) {
    parts.push(title);
  }
  return normalizeProductSlug(parts.join(' '));
}

export function extractPartCandidatesFromSlug(slug: string): string[] {
  const lower = String(slug || '').toLowerCase().trim();
  if (!lower) return [];
  const candidates: string[] = [];
  const hinted = LEGACY_SLUG_PART_HINTS[lower];
  if (hinted) candidates.push(hinted);

  const tokens = lower.split(/[^a-z0-9]+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.length >= 4 && /[a-z]/.test(token) && /\d/.test(token)) {
      candidates.push(token);
    }
    if (/\d/.test(token)) {
      for (let len = 2; len <= 4 && i + len <= tokens.length; len++) {
        const slice = tokens.slice(i, i + len);
        if (slice.some((t) => /\d/.test(t)) && slice.join('').length >= 5) {
          candidates.push(slice.join('-'));
        }
      }
    }
  }
  return Array.from(new Set(candidates));
}

/**
 * Unified 6-point SEO readiness audit shared across Product List, SEO Center, and Product Editors.
 */
export function evaluateProductSeoReadiness(product: any): ProductSeoReadiness {
  const published = isProductPublished(product);
  const notNoindex = product?.noindex !== true;
  const imageReady = hasRealProductImage(product);
  const hasPartOrModel = Boolean(
    String(product?.partNumber || '').trim() ||
    String(product?.modelNumber || '').trim() ||
    String(product?.sku || '').trim()
  );
  const hasCleanSlug = isProductSlugCanonical(product);
  const hasFocusKeyword = Boolean(String(product?.focusKeyword || '').trim());
  const approvedMeta = Boolean(
    product?.seoApproved === true &&
    String(product?.metaTitle || '').trim() &&
    String(product?.metaDescription || '').trim()
  );
  const indexable = isProductIndexable(product);
  const crawlReady = published && notNoindex && imageReady && indexable;

  const checks: ProductSeoReadinessCheck[] = [
    {
      id: 'published',
      label: 'Published & indexable',
      pass: published && notNoindex && indexable,
      hint: 'Set status to Published, keep noindex off, and include a part/model ID or description.',
    },
    {
      id: 'photo',
      label: 'Real photo',
      pass: imageReady,
      hint: 'Upload at least one real product image (not a placeholder).',
    },
    {
      id: 'identifier',
      label: 'Part / Model ID',
      pass: hasPartOrModel,
      hint: 'Fill in Part Number, Model Number, or SKU.',
    },
    {
      id: 'slug',
      label: 'Clean URL slug',
      pass: hasCleanSlug,
      hint: 'Use a lowercase hyphenated slug (a-z, 0-9, hyphens only) that includes the part number.',
    },
    {
      id: 'focusKeyword',
      label: 'Focus keyword',
      pass: hasFocusKeyword,
      hint: 'Set or generate a target focus keyword.',
    },
    {
      id: 'approvedMeta',
      label: 'Approved meta title & desc',
      pass: approvedMeta,
      hint: 'Generate or enter Meta Title + Meta Description, then check Approved for public pages.',
    },
  ];

  const score = checks.filter((c) => c.pass).length;
  const schemaType =
    Array.isArray(product?.reviews) && product.reviews.some((review: any) => Number(review?.rating) > 0)
      ? 'Product schema'
      : 'WebPage schema';

  return {
    score,
    maxScore: checks.length,
    checks,
    missingLabels: checks.filter((c) => !c.pass).map((c) => c.label),
    published,
    imageReady,
    approvedMeta,
    crawlReady,
    schemaType,
  };
}

export function compactPartToken(value?: string): string {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function buildFlexiblePartSearchPattern(query?: string): string | null {
  const raw = String(query || '').trim();
  if (!raw || raw.length > 32) return null;
  const compact = raw.replace(/[^a-z0-9]/gi, '');
  if (compact.length < 4 || compact.length > 24) return null;
  if (!(/[a-z]/i.test(compact) && /\d/.test(compact))) return null;
  return compact
    .split('')
    .map((ch) => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('[-_\\s]*');
}

export function buildPartNumberVariants(partNumber?: string, modelNumber?: string): string[] {
  const seeds = [String(partNumber || '').trim(), String(modelNumber || '').trim()].filter(Boolean);
  const variants: string[] = [];
  const seen = new Set<string>();

  const pushVariant = (v: string) => {
    const clean = v.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    variants.push(clean);
  };

  for (const seed of seeds) {
    // Only generate separator variants for actual alphanumeric part/model codes containing digits
    if (!/\d/.test(seed)) continue;
    pushVariant(seed);
    if (/[-_\s/]/.test(seed)) {
      pushVariant(seed.replace(/[_\s]+/g, '-'));
      pushVariant(seed.replace(/[-\s]+/g, '_'));
      pushVariant(seed.replace(/[-_]+/g, ' '));
      // Partial-compact form for multi-hyphen codes (e.g. MS-100T-PE -> MS100T-PE)
      const firstSepRemoved = seed.replace(/^([a-z]+)[-_]+(\d)/i, '$1$2');
      if (firstSepRemoved !== seed) {
        pushVariant(firstSepRemoved);
      }
      pushVariant(seed.replace(/[-_\s/]+/g, ''));
    }
  }

  return variants;
}

function formatBrandForTitle(rawBrand: string): string {
  const clean = rawBrand.trim();
  if (!clean) return '';
  if (clean.length <= 4 && clean === clean.toUpperCase()) return clean;
  if (clean === clean.toUpperCase()) {
    return clean.replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  }
  return clean;
}

function formatShortConditionWord(condition?: string): string {
  switch (condition) {
    case 'new-unused':
      return 'New / Unused';
    case 'new':
    case 'brand-new-sealed':
      return 'Brand New';
    case 'new-open-box':
      return 'Open-Box';
    case 'refurbished':
    case 'refurbished-tested':
    case 'reconditioned':
      return 'Refurbished';
    default:
      return 'Used';
  }
}

function extractConciseProductType(product: any, brandName: string, partNumber: string): string {
  const title = String(product?.title || '').trim();
  const modelNumber = String(product?.modelNumber || '').trim();
  let rest = title;
  if (brandName) {
    rest = rest.replace(new RegExp(brandName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), ' ');
  }
  for (const code of [partNumber, modelNumber].filter(Boolean)) {
    rest = rest.replace(new RegExp(code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), ' ');
    const flex = buildFlexiblePartSearchPattern(code);
    if (flex) {
      rest = rest.replace(new RegExp(flex, 'ig'), ' ');
    }
  }
  rest = rest.replace(/[\s\-\u2014_/|]+/g, ' ').trim();
  if (rest === rest.toUpperCase() && rest.length > 4) {
    rest = rest
      .split(/\s+/)
      .map((w) => (['HMI', 'PLC', 'VFD', 'PCB', 'OMD', 'CPU', 'DC', 'AC'].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
      .join(' ');
  }
  if (!rest) {
    const catName = String(product?.category?.name || '').trim();
    if (catName) return catName.split(/[&,]/)[0].trim();
  }
  return rest;
}

function dedupeTitleTokens(rawTitle: string): string {
  let clean = rawTitle
    .replace(/(\|\s*Tawwakal(?:\s+Marine(?:\s*&\s*Automation)?)?)+/gi, (m) => {
      const first = m.match(/\|\s*Tawwakal(?:\s+Marine(?:\s*&\s*Automation)?|\s+Automation)?/i);
      return first ? first[0] : ' | Tawwakal';
    })
    .replace(/\s{2,}/g, ' ')
    .trim();

  const words = clean.split(' ');
  const collapsed: string[] = [];
  for (const w of words) {
    const prev = collapsed[collapsed.length - 1];
    if (prev && w.length >= 2 && prev.toLowerCase() === w.toLowerCase()) continue;
    collapsed.push(w);
  }
  return collapsed.join(' ').trim();
}

export function buildProductSeoTitle(product: any): string | { absolute: string } {
  const title = String(product?.title || '').trim();
  const rawBrand = String(product?.brandName || product?.brand?.name || '').trim();
  const brandName = formatBrandForTitle(rawBrand);
  const partNumber = String(product?.partNumber || product?.modelNumber || product?.sku || '').trim();

  if (product?.metaTitle && String(product.metaTitle).trim()) {
    const customTitle = dedupeTitleTokens(String(product.metaTitle).trim());
    if (/tawwakal/i.test(customTitle)) {
      const compactTawwakal = customTitle.length > 65
        ? customTitle.replace(/\s*\|\s*Tawwakal\s+(?:Marine\s*&\s*)?Automation/i, ' | Tawwakal')
        : customTitle;
      return { absolute: compactTawwakal };
    }
    const matchesPart = !partNumber || compactPartToken(customTitle).includes(compactPartToken(partNumber));
    if (matchesPart && (customTitle.includes('|') || customTitle.length >= 35)) {
      return {
        absolute: customTitle.length <= 51 ? `${customTitle} | Tawwakal` : customTitle,
      };
    }
  }

  // Keep concise structured builder when condition is omitted (preserves deterministic caller contract)
  if (!product?.condition) {
    const parts: string[] = [];
    if (partNumber && !title.toLowerCase().includes(partNumber.toLowerCase())) {
      parts.push(partNumber);
    }
    parts.push(title);
    if (rawBrand && !title.toLowerCase().includes(rawBrand.toLowerCase())) {
      parts.push(rawBrand);
    }
    // Root layout template appends `| Tawwakal Marine & Automation`
    return parts.join(' - ');
  }

  const shortCond = formatShortConditionWord(product.condition);
  const shortType = extractConciseProductType(product, rawBrand, partNumber);
  const baseLead = [brandName, partNumber || title].filter(Boolean).join(' ').trim();
  const suffix = ` - ${shortCond} | Tawwakal`;

  const withType = shortType ? `${baseLead} ${shortType}` : baseLead;
  if (`${withType}${suffix}`.length <= 60) {
    return { absolute: `${withType}${suffix}` };
  }

  // Trim extra descriptor words to stay strictly within Google SERP ~60 char window
  const trimmedWords = shortType.split(/\s+/).filter(Boolean);
  while (trimmedWords.length > 0) {
    const candidate = `${baseLead} ${trimmedWords.join(' ')}${suffix}`;
    if (candidate.length <= 60) {
      return { absolute: candidate };
    }
    trimmedWords.pop();
  }

  const minimal = `${baseLead}${suffix}`;
  if (minimal.length <= 62) {
    return { absolute: minimal };
  }
  return { absolute: `${baseLead} | Tawwakal` };
}

function sanitizeInlineSnippet(text: string): string {
  return text
    .replace(/\r?\n+/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,.\-]+|[\s,.\-]+$/g, '')
    .trim();
}

function isCuratedReadableMeta(text: string): boolean {
  if (!text || text.length < 95) return false;
  if (/[\r\n]/.test(text)) return false;
  if (/Model No\s*[:-]|Product Name\s*[:-]|\bSource\b|\bSourcing\b/i.test(text)) return false;
  if (text === text.toUpperCase()) return false;
  return true;
}

function extractKeySpecsForMeta(product: any, partNumber: string): string {
  const specs = product?.specifications && typeof product.specifications === 'object'
    ? Object.entries(product.specifications)
        .filter(([, v]) => v !== null && v !== undefined && String(v).trim())
        .slice(0, 2)
        .map(([, v]) => String(v).trim())
    : [];
  if (specs.length > 0) {
    return specs.join(', ');
  }

  const rawDesc = String(product?.description || '').trim();
  if (!rawDesc) return '';
  const cleanedLines = rawDesc
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter((l) => {
      if (!l) return false;
      if (partNumber && compactPartToken(l) === compactPartToken(partNumber)) return false;
      if (/\d/.test(l) && /(VAC|VDC|KW|HP|AMP|HZ|VOLT|W|IP\d)/i.test(l)) return true;
      return false;
    });
  return cleanedLines.slice(0, 2).join(', ');
}

export function buildProductMetaDescription(product: any): string {
  const rawCustomMeta = String(product?.metaDescription || '')
    .trim()
    .replace(/Request photos & price quote\.\s*Request quotation today\.?/i, 'Request photos & price quote.')
    .trim();
  if (isCuratedReadableMeta(rawCustomMeta)) {
    return rawCustomMeta.length > 160 ? `${rawCustomMeta.slice(0, 157)}...` : rawCustomMeta;
  }

  const title = String(product?.title || '').trim();
  const rawBrand = String(product?.brandName || product?.brand?.name || '').trim();
  const brandName = formatBrandForTitle(rawBrand);
  const partNumber = String(product?.partNumber || product?.modelNumber || product?.sku || '').trim();
  const shortCond = formatShortConditionWord(product?.condition);
  const rawDescription = String(product?.description || '').trim();

  if (
    rawDescription.length >= 90 &&
    !/[\r\n]/.test(rawDescription) &&
    rawDescription !== rawDescription.toUpperCase() &&
    !/\bsource\b|\bsourcing\b/i.test(rawDescription)
  ) {
    const prefix = partNumber && !rawDescription.toLowerCase().includes(partNumber.toLowerCase())
      ? `${partNumber} - `
      : '';
    const combined = sanitizeInlineSnippet(`${prefix}${rawDescription}`);
    return combined.length > 158 ? `${combined.slice(0, 155)}...` : combined;
  }

  const shortType = extractConciseProductType(product, rawBrand, partNumber);
  const lead = [brandName, partNumber || title, shortType].filter(Boolean).join(' ').trim();
  const keySpec = extractKeySpecsForMeta(product, partNumber);
  const detailParen = [shortCond, keySpec].filter(Boolean).join(', ');

  const candidateFull = `${lead} (${detailParen}) stocked in India. Photos & dispatch details on request. Worldwide shipping. Request quote.`;
  if (candidateFull.length <= 160) return candidateFull;

  const candidateMid = `${lead} (${shortCond}) available in stock. Verified photos on request. Worldwide dispatch. Request quote.`;
  if (candidateMid.length <= 160) return candidateMid;

  const candidateShort = `${lead} (${shortCond}). Request photos, availability & worldwide B2B quote from Tawwakal.`;
  return candidateShort.length > 160 ? `${candidateShort.slice(0, 157)}...` : candidateShort;
}

export type ProductFaqItem = {
  question: string;
  answer: string;
};

export type ProductOverviewContent = {
  summary: string;
  applicationNotes: string;
  conditionVerification: string;
  partVariants: string[];
};

export function buildProductOverview(product: any): ProductOverviewContent {
  const title = String(product?.title || '').trim();
  const rawBrand = String(product?.brandName || product?.brand?.name || '').trim();
  const brandName = formatBrandForTitle(rawBrand) || 'OEM';
  const partNumber = String(product?.partNumber || product?.sku || '').trim();
  const modelNumber = String(product?.modelNumber || '').trim();
  const categoryName = String(product?.category?.name || 'Marine & Industrial Automation').trim();
  const conditionLabel = formatProductCondition(product?.condition);
  const availabilityLabel = formatProductAvailability(product?.availability);
  const identifier = partNumber || modelNumber || title;
  const storedAlts = [
    ...(Array.isArray(product?.altPartNumbers) ? product.altPartNumbers : []),
    ...(Array.isArray(product?.alternatePartNumbers) ? product.alternatePartNumbers : []),
  ]
    .map((x) => String(x || '').trim())
    .filter(Boolean);
  const variants = Array.from(new Set([...buildPartNumberVariants(partNumber, modelNumber), ...storedAlts]));
  const lowerCtx = `${title} ${categoryName} ${modelNumber}`.toLowerCase();

  const customSummary = String(product?.summary || '').trim();
  const summary =
    customSummary.length >= 40
      ? customSummary
      : `Tawwakal Marine & Automation supplies the ${brandName} ${identifier}${modelNumber && modelNumber !== identifier ? ` (${modelNumber})` : ''} under ${categoryName} from Bhavnagar near Alang, Gujarat, India. Listed in ${conditionLabel} condition (${availabilityLabel}) for marine vessels, shipyards, and industrial maintenance teams requiring exact model-matched hardware.`;

  let applicationNotes =
    `${brandName} ${identifier} units are commonly procured as direct drop-in replacements for existing automation control cabinets, engine-room panels, and production machinery where matching firmware, footprint, or electrical ratings avoids costly cabinet rewiring.`;

  if (/motor\s*controller|soft\s*starter|starter|smc-3|tesys|overload/i.test(lowerCtx)) {
    applicationNotes =
      `This ${brandName} ${identifier} motor control unit supports three-phase industrial and marine auxiliary motor management, soft starting, or overload protection in switchboards and MCC panels. Always verify motor current range, line voltage rating, control supply voltage suffix, and fieldbus option on the chassis nameplate before ordering.`;
  } else if (/drive|vfd|inverter|servo/i.test(lowerCtx)) {
    applicationNotes =
      `This ${brandName} ${identifier} drive/inverter module supports industrial motor-speed control in pumps, fans, conveyors, winches, and marine auxiliary machinery. Before ordering an exact replacement drive, engineering teams should confirm the mains supply voltage, kW/HP rating, frame code, and option-board suffix printed on the drive chassis nameplate.`;
  } else if (/oil mist|visatron|graviner|omd|md-9/i.test(lowerCtx)) {
    applicationNotes =
      `This ${brandName} ${identifier} oil mist monitoring unit is designed for two-stroke and four-stroke marine propulsion and auxiliary diesel crankcase protection systems. Before ordering, superintendents should confirm sensor head type, valve/measuring-box interface, operating voltage suffix, and system mark/revision on the engine-room nameplate.`;
  } else if (/purifier|separator|alfa laval|westfalia|viscochief|heatpac|epc-|mtc60/i.test(lowerCtx)) {
    applicationNotes =
      `This ${brandName} ${identifier} spare is used in marine fuel oil, lube oil purifier, separator, and viscosity-control installations. Verify the exact board/valve part code, EPC/control revision, heater or solenoid voltage rating, and nameplate label against your vessel purifier system before dispatch.`;
  } else if (/fire|smoke|heat detector|salwico|autronica|consilium|bhh-|cs3000|cs4000|flame/i.test(lowerCtx)) {
    applicationNotes =
      `This ${brandName} ${identifier} safety component supports shipboard and industrial fire detection, gas/smoke alarm loops, and burner flame supervision panels. Always verify loop protocol, Ex/hazardous-area suffix where specified, detector base pinout, and firmware/board revision on your existing panel nameplate.`;
  } else if (/autochief|norcontrol|nabco|nabtesco|lyngso|kongsberg|stn atlas|sam electronics|jrcs|telegraph|engine room|alarm|monitoring|geamar|epp |emp /i.test(lowerCtx)) {
    applicationNotes =
      `This ${brandName} ${identifier} marine control hardware supports vessel engine-room alarm monitoring systems (AMS), propulsion/telegraph stations, and automated power-management cabinets. Confirm the full PCB/module revision, EPROM or software version, terminal block layout, and cabinet nameplate code prior to replacement.`;
  } else if (/plc|logic\s*controller|modicon|simatic|repeater|profibus|cpu|i\/o|pcb|board|card/i.test(lowerCtx)) {
    applicationNotes =
      `${brandName} ${identifier} hardware is built for automated machine control, industrial fieldbus segmentation, and marine monitoring cabinets. Confirm the exact catalog suffix, supply voltage (such as 24V DC where specified), bus communication protocol, and firmware or hardware revision against your existing panel bill of materials and nameplate prior to installation.`;
  } else if (/hmi|touch|panel|display|wcu|watch cabin/i.test(lowerCtx)) {
    applicationNotes =
      `${brandName} ${identifier} operator panels are deployed for machine visualization, PLC interface monitoring, and vessel control-room stations. When replacing an existing ${brandName} touch panel, verify supply voltage, rear communication ports, and front bezel dimensions against your existing cabinet cutout and nameplate.`;
  } else if (/radar|navigation|meter|rpm|synchroscope|indicator|sensor|transmitter|governor|avr|voltage regulator|relay|breaker/i.test(lowerCtx)) {
    applicationNotes =
      `${brandName} ${identifier} instrumentation and protection hardware supports bridge navigation, generator synchronization, propulsion feedback, and industrial process loops. Match the complete hardware code, scale/range marking, revision index, and signal rating on your equipment nameplate before confirming dispatch.`;
  } else {
    applicationNotes =
      `${brandName} ${identifier} hardware is stocked for drop-in maintenance across marine engine rooms, offshore assets, and industrial automation panels. Confirm the complete part number, revision suffix, and supply rating on your existing unit nameplate before ordering.`;
  }

  const conditionVerification =
    product?.condition === 'new-unused'
      ? `Supplied in ${conditionLabel} condition. Unedited physical unit and nameplate photographs can be shared against your Quick Enquiry prior to dispatch so your technical superintendent can verify exact label codes and terminal condition. International air freight via DHL, FedEx, or buyer-nominated forwarders is coordinated directly from India.`
      : `Listed in ${conditionLabel} condition${product?.testingStatus ? ` (${product.testingStatus})` : ''}. Upon enquiry, our Bhavnagar warehouse team can share unedited chassis and label photographs showing serial stickers, connectors, and enclosure state prior to export dispatch.`;

  return {
    summary,
    applicationNotes,
    conditionVerification,
    partVariants: variants,
  };
}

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
  const formattedBrand = formatBrandForTitle(brandName);
  const categoryName = String(product.category?.name || '').trim();
  const identifier = partNumber || modelNumber || title;
  const variants = buildPartNumberVariants(partNumber, modelNumber);
  const lowerCtx = `${title} ${categoryName} ${modelNumber}`.toLowerCase();

  if (partNumber || modelNumber || brandName) {
    const details: string[] = [];
    if (brandName) details.push(`Manufacturer: ${brandName}`);
    if (partNumber) details.push(`Part Number: ${partNumber}`);
    if (modelNumber && modelNumber !== partNumber) details.push(`Model: ${modelNumber}`);
    if (categoryName) details.push(`Category: ${categoryName}`);
    if (variants.length > 1) details.push(`Common search spellings: ${variants.join(', ')}`);

    faqs.push({
      question: `What are the exact identification details for ${title}?`,
      answer: `${title} is listed with ${details.join(', ')}. Always verify the complete nameplate code before ordering.`,
    });
  }

  const conditionLabel = formatProductCondition(product.condition);
  const testingStatus = String(product.testingStatus || '').trim();
  const warranty = resolveProductWarranty(product.warranty);
  const conditionParts = [`Condition: ${conditionLabel}`];
  if (testingStatus) conditionParts.push(`Testing: ${testingStatus}`);
  conditionParts.push(`Warranty terms: ${warranty}`);

  faqs.push({
    question: `What condition and inspection information applies to ${identifier}?`,
    answer:
      product.condition === 'new-unused'
        ? `${conditionParts.join('. ')}. Supplied in New / Unused condition by Tawwakal Marine & Automation (marine and industrial automation stockist and supplier). Not represented as refurbished, bench-tested, or factory-sealed unless explicitly documented on your quote. Unedited chassis and nameplate photos are available upon enquiry prior to order confirmation.`
        : `${conditionParts.join('. ')}. Full technical confirmation and unit photographs can be provided alongside your quotation.`,
  });

  const manualFaqs = product.seoApproved === true && Array.isArray(product.faq) ? product.faq : [];
  for (const item of manualFaqs) {
    if (typeof item?.question === 'string' && typeof item?.answer === 'string' && item.question.trim() && item.answer.trim()) {
      faqs.push({ question: item.question.trim(), answer: item.answer.trim() });
    }
  }

  if (/motor\s*controller|soft\s*starter|smc-3|tesys/i.test(lowerCtx)) {
    faqs.push({
      question: `What electrical ratings should be verified before replacing ${formattedBrand || ''} ${identifier}?`.replace(/\s+/g, ' ').trim(),
      answer: `Confirm motor full-load current range, three-phase line voltage, control supply voltage suffix (for example 100-240V AC vs 24V DC variants), and fieldbus protocol or auxiliary contact layout on your existing panel label. Request close-up nameplate photos via Send Enquiry to match exact part suffixes.`,
    });
  } else if (/drive|vfd|inverter|servo/i.test(lowerCtx)) {
    faqs.push({
      question: `What nameplate specs should be checked before replacing a ${formattedBrand || ''} ${identifier} drive?`.replace(/\s+/g, ' ').trim(),
      answer: `Verify mains voltage input, motor output power (kW/HP), current rating, enclosure/IP class, and communication card options against the drive label on your panel. You can also send a photo of your existing drive label with your Quick Enquiry for side-by-side label matching.`,
    });
  } else if (/plc|logic\s*controller|modicon|simatic|repeater|profibus|cpu/i.test(lowerCtx)) {
    faqs.push({
      question: `How can I confirm bus protocol and hardware compatibility for ${formattedBrand || ''} ${identifier}?`.replace(/\s+/g, ' ').trim(),
      answer: `Verify the exact part suffix, supply voltage, communication interfaces (Ethernet and supported protocols such as Modbus TCP), and hardware version or successor cross-reference against your cabinet drawing. Do not assume PROFIBUS DP/MPI support; confirm interfaces against the official datasheet and unit nameplate. Request chassis and label photographs with your quotation.`,
    });
  } else if (/hmi|touch|panel|display/i.test(lowerCtx)) {
    faqs.push({
      question: `What details should be confirmed when ordering ${formattedBrand || ''} ${identifier} HMI hardware?`.replace(/\s+/g, ' ').trim(),
      answer: `Confirm the exact HMI part suffix, DC power rating (e.g., 24V DC where applicable), serial/communication ports, and touch-panel revision on your rear nameplate. If your plant uses an older backup project file, check hardware revision compatibility with your commissioning engineer prior to swap.`,
    });
  } else if (/oil mist|visatron|graviner|omd|md-9/i.test(lowerCtx)) {
    faqs.push({
      question: `How do I verify compatibility for ${formattedBrand || ''} ${identifier} oil mist equipment?`.replace(/\s+/g, ' ').trim(),
      answer: `Match the complete part code, detector/measuring-head model series, valve box type, and DC power or alarm relay configuration on your engine-room unit nameplate. Request unedited chassis and label photos via Send Enquiry before dispatch.`,
    });
  } else if (/autochief|norcontrol|nabco|nabtesco|lyngso|kongsberg|stn atlas|sam electronics|jrcs|fire|salwico|autronica|consilium|purifier|alfa laval|westfalia/i.test(lowerCtx)) {
    faqs.push({
      question: `What revision and system checks apply before replacing ${formattedBrand || ''} ${identifier}?`.replace(/\s+/g, ' ').trim(),
      answer: `Confirm the exact PCB/module part number, hardware revision, EPROM/firmware sticker (where fitted), and vessel control-system family against your shipboard spare list or rear nameplate. You can send a photo of your existing board label with your enquiry for side-by-side matching.`,
    });
  }

  faqs.push({
    question: `How can I request photos and a quotation for ${identifier}?`,
    answer: `Click the Get Price & Photos button on this page, enter your name and email address with the auto-attached part details, or email sales@tawwakalautomation.com for current stock availability and worldwide shipping options.`,
  });

  const seenQuestions = new Set<string>();
  return faqs.filter((item) => {
    const q = item.question.trim();
    const a = item.answer.trim();
    if (!q || !a) return false;
    const norm = q.toLowerCase();
    if (seenQuestions.has(norm)) return false;
    seenQuestions.add(norm);
    return true;
  });
}

function toSafeIsoDate(rawDate: unknown): string | undefined {
  if (!rawDate) return undefined;
  const parsed = new Date(rawDate as any);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().split('T')[0];
}

export type ProductImageSeoEntry = {
  url: string;
  alt: string;
  title: string;
  caption: string;
};

export function buildDefaultProductImageAlts(product: any, count: number): string[] {
  const title = String(product?.title || 'Product').trim();
  const brand = String(product?.brandName || product?.brand?.name || '').trim();
  const partNumber = String(product?.partNumber || product?.sku || product?.modelNumber || '').trim();
  const base = [brand, partNumber, title].filter(Boolean).join(' ');
  return Array.from({ length: Math.max(0, count) }, (_, idx) => `${base} product photo ${idx + 1}`.replace(/\s+/g, ' ').trim());
}

export function buildProductImageSeoEntries(
  product: any,
  slug: string,
  galleryImages: string[] = []
): ProductImageSeoEntry[] {
  const seen = new Set<string>();
  const absoluteImages: string[] = [];

  for (const img of galleryImages) {
    if (typeof img !== 'string' || !img.trim()) continue;
    const resolved = img.startsWith('http') ? img.trim() : `${SITE_URL}${img.trim()}`;
    if (!seen.has(resolved)) {
      seen.add(resolved);
      absoluteImages.push(resolved);
    }
  }

  if (absoluteImages.length === 0) return [];

  const title = String(product?.title || slug || '').trim();
  const rawBrand = String(product?.brandName || product?.brand?.name || '').trim();
  const brandName = formatBrandForTitle(rawBrand);
  const partNumber = String(product?.partNumber || product?.modelNumber || product?.sku || '').trim();
  const modelNumber = String(product?.modelNumber || '').trim();
  const categoryName = String(product?.category?.name || 'Marine & Industrial Equipment').trim();
  const conditionLabel = formatProductCondition(product?.condition);
  const variants = buildPartNumberVariants(partNumber, modelNumber);
  const keywordsList: string[] = Array.isArray(product?.keywords)
    ? product.keywords.map((k: unknown) => String(k || '').trim()).filter(Boolean)
    : [];

  const total = absoluteImages.length;

  return absoluteImages.map((url, idx) => {
    const viewTag = total > 1 ? `Photo ${idx + 1} of ${total}` : 'Unit Photo';
    const rotatedVariant = variants.length > 0 ? variants[idx % variants.length] : '';
    const rotatedKeyword = keywordsList.length > 0 ? keywordsList[idx % keywordsList.length] : '';

    const descriptorParts = [
      title,
      rotatedVariant && !title.toLowerCase().includes(rotatedVariant.toLowerCase()) ? rotatedVariant : '',
      brandName && !title.toLowerCase().includes(brandName.toLowerCase()) ? brandName : '',
    ].filter(Boolean);

    const focusPhrase =
      rotatedKeyword && !descriptorParts.join(' ').toLowerCase().includes(rotatedKeyword.toLowerCase())
        ? rotatedKeyword
        : `${conditionLabel} - ${categoryName}`;

    const approvedAlt = product?.seoApproved === true && Array.isArray(product?.imageAlts) ? String(product.imageAlts[idx] || '').trim() : '';
    const alt = approvedAlt || `${descriptorParts.join(' ')} (${focusPhrase}) - ${viewTag} | Tawwakal Automation`.replace(/\s+/g, ' ').trim();
    const imgTitle = `${descriptorParts.join(' ')} - ${viewTag} | Tawwakal Marine & Automation`.replace(/\s+/g, ' ').trim();
    const caption = `${title}${partNumber ? ` (${partNumber})` : ''}${rotatedKeyword ? ` · ${rotatedKeyword}` : ''} - ${conditionLabel} unit stocked in Bhavnagar, India (${viewTag}).`.replace(/\s+/g, ' ').trim();

    return {
      url,
      alt,
      title: imgTitle,
      caption,
    };
  });
}

export function buildProductStructuredDataPayload(
  product: any,
  slug: string,
  galleryImages: string[] = []
): { primarySchema: Record<string, any>; faqSchema: Record<string, any> | null } {
  const validReviews = Array.isArray(product?.reviews)
    ? product.reviews.filter((r: any) => Number(r?.rating) > 0)
    : [];
  const reviewCount = validReviews.length;
  // Storefront displays quote-only RFQs with no public pricing, so never emit Offer prices in JSON-LD.
  const hasRichResultData = reviewCount > 0;

  const brandName = product?.brandName || (product?.brand && product.brand.name) || '';
  const categoryName = product?.category?.name || 'Marine & Industrial Equipment';
  const canonicalUrl = getProductCanonicalUrl(product, slug);
  const partNumber = product?.mpn || product?.partNumber || product?.sku || product?.modelNumber || '';
  const imageEntries = buildProductImageSeoEntries(product, slug, galleryImages);
  const allImages: string[] = imageEntries.map((entry) => entry.url);
  const imageObjectNodes = imageEntries.map((entry, idx) => ({
    '@type': 'ImageObject',
    '@id': `${canonicalUrl}#image-${idx + 1}`,
    url: entry.url,
    contentUrl: entry.url,
    name: entry.title,
    caption: entry.caption,
    representativeOfPage: idx === 0,
  }));
  const resolvedDescription =
    product?.description ||
    `${product?.title || slug}${brandName ? ` by ${brandName}` : ''} - ${categoryName} supplied by Tawwakal Marine & Automation.`;

  const faqs = buildProductFaqs(product);
  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        }
      : null;

  const mergedKeywords = Array.from(new Set([
    ...(Array.isArray(product?.keywords) ? product.keywords : []),
    ...(Array.isArray(product?.secondaryKeywords) ? product.secondaryKeywords : []),
    ...(Array.isArray(product?.altPartNumbers) ? product.altPartNumbers : []),
    ...(Array.isArray(product?.alternatePartNumbers) ? product.alternatePartNumbers : []),
  ].map((k) => String(k || '').trim()).filter(Boolean))).slice(0, 16);

  // Google Search Console flags `Product` markup missing offers, review, AND aggregateRating
  // as "1 invalid item detected". For quote-only B2B products without prices or reviews,
  // emit valid WebPage markup alongside BreadcrumbList and FAQPage instead of invalid Product markup.
  if (!hasRichResultData) {
    const dateModified = formatSeoDisplayDate(
      product?.updatedAt || product?.seoLastUpdated || product?.seoGeneratedAt || product?.createdAt
    ).iso;
    const datePublished = toSafeIsoDate(product?.createdAt);
    const webPageSchema: Record<string, any> = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': canonicalUrl,
      name: product?.title || slug,
      ...(partNumber ? { alternativeHeadline: `${brandName ? `${brandName} ` : ''}${partNumber}` } : {}),
      url: canonicalUrl,
      description: product?.summary || resolvedDescription,
      inLanguage: 'en',
      dateModified,
      ...(datePublished ? { datePublished } : {}),
      ...(mergedKeywords.length > 0 ? { keywords: mergedKeywords.join(', ') } : {}),
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '#product-overview-heading'],
      },
      ...(imageObjectNodes.length > 0
        ? {
            primaryImageOfPage: imageObjectNodes[0],
            image: imageObjectNodes,
          }
        : {}),
      isPartOf: {
        '@type': 'WebSite',
        name: 'Tawwakal Marine & Automation',
        url: SITE_URL,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Tawwakal Marine & Automation',
        url: SITE_URL,
      },
    };
    return { primarySchema: webPageSchema, faqSchema };
  }

  const resolvedItemCondition =
    product.condition === 'new-unused' ||
    product.condition === 'new' ||
    product.condition === 'brand-new-sealed' ||
    product.condition === 'new-open-box'
      ? 'https://schema.org/NewCondition'
      : product.condition === 'refurbished' ||
          product.condition === 'refurbished-tested' ||
          product.condition === 'reconditioned'
        ? 'https://schema.org/RefurbishedCondition'
        : 'https://schema.org/UsedCondition';

  const additionalProperty: Array<{ '@type': string; name: string; value: string }> = [];
  if (product.partNumber) {
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Part Number', value: String(product.partNumber) });
  }
  if (product.modelNumber) {
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Model Number', value: String(product.modelNumber) });
  }
  additionalProperty.push({
    '@type': 'PropertyValue',
    name: 'Condition',
    value: formatProductCondition(product.condition),
  });
  if (product.testingStatus) {
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Testing Status', value: String(product.testingStatus) });
  }
  additionalProperty.push({
    '@type': 'PropertyValue',
    name: 'Warranty',
    value: resolveProductWarranty(product.warranty),
  });
  if (product.originLocation) {
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Dispatch Hub', value: String(product.originLocation) });
  }
  if (product.specifications && typeof product.specifications === 'object') {
    for (const [key, value] of Object.entries(product.specifications)) {
      if (value !== null && value !== undefined && String(value).trim()) {
        additionalProperty.push({
          '@type': 'PropertyValue',
          name: key,
          value: String(value),
        });
      }
    }
  }

  const rawGtin =
    product?.gtin ||
    product?.gtin13 ||
    product?.specifications?.['EAN / GTIN'] ||
    product?.specifications?.EAN ||
    product?.specifications?.GTIN ||
    '';
  const cleanGtin = String(rawGtin).replace(/\D/g, '');

  const productData: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: allImages.length > 0 ? allImages : [`${SITE_URL}/og-image.png`],
    description: resolvedDescription,
    sku: product.sku || product.partNumber || `TA-${slug.toUpperCase().slice(0, 20)}`,
    ...(partNumber ? { mpn: partNumber } : {}),
    ...(cleanGtin.length === 13 ? { gtin13: cleanGtin } : {}),
    ...(product.modelNumber ? { model: product.modelNumber } : {}),
    category: categoryName,
    url: canonicalUrl,
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
  };

  if (brandName) {
    productData.brand = {
      '@type': 'Brand',
      name: brandName,
    };
  }

  if (reviewCount > 0) {
    const totalRating = validReviews.reduce((acc: number, r: any) => acc + Number(r.rating), 0);
    productData.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: (totalRating / reviewCount).toFixed(1),
      reviewCount,
      bestRating: '5',
      worstRating: '1',
    };

    productData.review = validReviews.slice(0, 5).map((r: any) => {
      const safeDate = toSafeIsoDate(r.date);
      return {
        '@type': 'Review',
        reviewRating: {
          '@type': 'Rating',
          ratingValue: r.rating,
          bestRating: '5',
        },
        author: {
          '@type': 'Person',
          name: r.userName || 'Verified Client',
        },
        ...(r.comment ? { reviewBody: r.comment } : {}),
        ...(safeDate ? { datePublished: safeDate } : {}),
      };
    });
  }

  return { primarySchema: productData, faqSchema };
}
