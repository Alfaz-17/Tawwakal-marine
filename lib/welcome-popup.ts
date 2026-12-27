export type EnquiryPurpose =
  | 'product-availability'
  | 'quotation'
  | 'technical-support'
  | 'catalogue';

export interface ActivePageProductContext {
  productId?: string;
  productTitle?: string;
  partNumber?: string;
  modelNumber?: string;
  brandName?: string;
  conditionLabel?: string;
  source?: 'product-page' | 'image-section' | 'search' | 'category' | 'brand';
}

export const ENQUIRY_PURPOSES: Array<{
  id: EnquiryPurpose;
  label: string;
  headline: string;
  hint: string;
}> = [
  {
    id: 'product-availability',
    label: 'Product Availability',
    headline: 'Check Stock & Unit Photos',
    hint: 'Verify current warehouse availability and receive unedited unit & label photos.',
  },
  {
    id: 'quotation',
    label: 'Quotation',
    headline: 'Request B2B Quotation',
    hint: 'Get current pricing, 29-day warranty confirmation, and global dispatch terms.',
  },
  {
    id: 'technical-support',
    label: 'Technical Support',
    headline: 'Confirm Specs & Compatibility',
    hint: 'Match voltage ratings, protocols, and part suffixes with our team.',
  },
  {
    id: 'catalogue',
    label: 'Catalogue',
    headline: 'Request Stockist Catalogue',
    hint: 'Receive our stocked marine & industrial automation spare parts list.',
  },
];

export function formatAutoFilledProductLabel(ctx?: ActivePageProductContext | null): string {
  if (!ctx) return '';
  const title = String(ctx.productTitle || '').trim();
  const part = String(ctx.partNumber || '').trim();
  if (title && part && !title.toLowerCase().includes(part.toLowerCase())) {
    return `${title} (${part})`;
  }
  if (title) return title;
  if (part) return part;
  if (ctx.brandName) return `${String(ctx.brandName).trim()} Spare Parts`;
  return '';
}

export function extractProductHintFromLocation(
  pathname: string,
  searchParams?: URLSearchParams | string | null
): ActivePageProductContext | null {
  const params =
    typeof searchParams === 'string'
      ? new URLSearchParams(searchParams)
      : searchParams || null;

  const q = String(params?.get('q') || params?.get('search') || '').trim();
  const paramProduct = String(params?.get('product') || '').trim();
  const paramPart = String(params?.get('partNumber') || '').trim();
  const paramCategory = String(params?.get('category') || '').trim();

  if (paramProduct || paramPart) {
    return {
      productTitle: paramProduct || paramPart,
      partNumber: paramPart || undefined,
      source: 'search',
    };
  }

  if (q) {
    return {
      productTitle: q,
      partNumber: /\d/.test(q) ? q : undefined,
      source: 'search',
    };
  }

  if (pathname?.startsWith('/product/')) {
    const rawSlug = decodeURIComponent(pathname.slice('/product/'.length)).split('/')[0]?.trim() || '';
    if (rawSlug) {
      const tokens = rawSlug.split('-').filter(Boolean);
      const formattedTokens = tokens.map((t) =>
        /\d/.test(t) ? t.toUpperCase() : t.replace(/^\w/, (c) => c.toUpperCase())
      );
      const partTokens = tokens.filter((t) => /\d/.test(t));
      const detectedPart = partTokens.length >= 2 && rawSlug.includes('-')
        ? partTokens.join('-').toUpperCase()
        : partTokens[0]?.toUpperCase();
      return {
        productTitle: formattedTokens.join(' '),
        partNumber: detectedPart || undefined,
        source: 'product-page',
      };
    }
  }

  if (pathname?.startsWith('/brand/')) {
    const rawBrand = decodeURIComponent(pathname.slice('/brand/'.length)).split('/')[0]?.trim() || '';
    if (rawBrand) {
      const formattedBrand = rawBrand.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      return {
        productTitle: `${formattedBrand} Spare Parts`,
        brandName: formattedBrand,
        source: 'brand',
      };
    }
  }

  if (pathname?.startsWith('/products/')) {
    const slug = decodeURIComponent(pathname.replace('/products/', '')).replace(/-/g, ' ').trim();
    if (slug) {
      return {
        productTitle: slug.replace(/\b\w/g, (c) => c.toUpperCase()),
        source: 'category',
      };
    }
  }

  if (pathname === '/products' && paramCategory && paramCategory.toLowerCase() !== 'all') {
    const catLabel = decodeURIComponent(paramCategory).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    if (catLabel) {
      return {
        productTitle: catLabel,
        source: 'category',
      };
    }
  }

  return null;
}

export function shouldTriggerWelcomePopup({
  pathname,
  alreadyHandled,
  hasOpenModal,
  elapsedSeconds,
  pagesVisited,
  maxScrollY,
  scrollRatio,
}: {
  pathname: string;
  alreadyHandled: boolean;
  hasOpenModal: boolean;
  elapsedSeconds: number;
  pagesVisited: number;
  maxScrollY: number;
  scrollRatio: number;
}): boolean {
  if (alreadyHandled || hasOpenModal) return false;
  if (!pathname || pathname.startsWith('/admin') || pathname === '/contact') return false;
  if (elapsedSeconds < 10) return false;
  const scrolledEnough = maxScrollY >= 320 || scrollRatio >= 0.3;
  const exploredPages = pagesVisited >= 2;
  const lingeredOnSite = elapsedSeconds >= 18;
  return scrolledEnough || exploredPages || lingeredOnSite;
}
