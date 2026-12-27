export const PRODUCT_PLACEHOLDER_IMAGE = '/product-placeholder.webp';
export const PRODUCT_OG_FALLBACK_IMAGE = '/og-image.png';

const PLACEHOLDER_TOKENS = new Set([
  'null',
  'undefined',
  'none',
  'n/a',
  'na',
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
  PRODUCT_PLACEHOLDER_IMAGE,
]);

const CONFIGURED_NEXT_IMAGE_HOSTS = new Set([
  'res.cloudinary.com',
  'images.unsplash.com',
  'images.pexels.com',
]);

/**
 * Normalizes a product image URL/path.
 * Returns null if missing, empty, malformed, or pointing to a legacy placeholder asset.
 */
export function normalizeProductImageSrc(src?: string | null): string | null {
  if (typeof src !== 'string') return null;
  const trimmed = src.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (PLACEHOLDER_TOKENS.has(lower) || lower.startsWith('/categories/')) {
    return null;
  }

  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('data:image/') ||
    lower.startsWith('blob:')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  return null;
}

/**
 * Resolves a product image source, returning the Tawwakal Automation placeholder
 * when the image is missing, empty, or invalid.
 */
export function resolveProductImage(
  src?: string | null,
  fallback: string = PRODUCT_PLACEHOLDER_IMAGE
): string {
  return normalizeProductImageSrc(src) ?? fallback;
}

/**
 * Collects unique, valid product gallery image URLs (primary + secondary).
 */
export function getProductGalleryImages(product?: {
  image?: string | null;
  images?: Array<string | null> | null;
} | null): string[] {
  if (!product) return [];
  const seen = new Set<string>();
  const result: string[] = [];

  const pushIfValid = (raw?: string | null) => {
    const normalized = normalizeProductImageSrc(raw);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  };

  pushIfValid(product.image);
  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      pushIfValid(img);
    }
  }

  return result;
}

/**
 * Returns true if Next.js Image Optimization can safely optimize the given src
 * according to next.config.mjs remotePatterns.
 */
export function isNextImageOptimizable(src: string): boolean {
  if (!src) return false;
  if (src.startsWith('/')) {
    return !src.toLowerCase().endsWith('.svg');
  }
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && CONFIGURED_NEXT_IMAGE_HOSTS.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}
