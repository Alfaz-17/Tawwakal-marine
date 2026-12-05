import React from 'react';
import {
  SITE_URL,
  buildProductFaqs,
  formatProductCondition,
  getProductCanonicalUrl,
} from '@/lib/seo/product-seo';

type ProductStructuredDataProps = {
  product: {
    _id?: string;
    slug?: string;
    title: string;
    description?: string;
    image?: string;
    images?: string[];
    category?: any;
    price?: number;
    availability?: string;
    condition?: string;
    brandName?: string;
    brand?: any;
    sku?: string;
    mpn?: string;
    partNumber?: string;
    modelNumber?: string;
    testingStatus?: string;
    warranty?: string;
    originLocation?: string;
    specifications?: Record<string, any>;
    keywords?: string[];
    reviews?: Array<{ rating: number; userName?: string; comment?: string; date?: string }>;
    questions?: Array<{ question?: string; answer?: string }>;
  };
  slug: string;
};

export default function ProductStructuredData({ product, slug }: ProductStructuredDataProps) {
  const reviewCount = product.reviews?.filter(r => r.rating > 0).length || 0;
  const brandName = product.brandName || (product.brand && product.brand.name) || '';
  const categoryName = product.category?.name || 'Marine & Industrial Equipment';
  const canonicalUrl = getProductCanonicalUrl(product, slug);
  const partNumber = product.mpn || product.partNumber || product.sku || product.modelNumber || '';

  const allImages: string[] = [];
  if (product.image) {
    allImages.push(product.image.startsWith('http') ? product.image : `${SITE_URL}${product.image}`);
  }
  if (product.images && Array.isArray(product.images)) {
    for (const img of product.images) {
      if (!img) continue;
      allImages.push(img.startsWith('http') ? img : `${SITE_URL}${img}`);
    }
  }

  const resolvedItemCondition =
    product.condition === 'new' || product.condition === 'brand-new-sealed' || product.condition === 'new-open-box'
      ? 'https://schema.org/NewCondition'
      : product.condition === 'refurbished' || product.condition === 'refurbished-tested' || product.condition === 'reconditioned'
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
  if (product.warranty) {
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Warranty', value: String(product.warranty) });
  }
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

  const productData: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: allImages.length > 0 ? allImages : [`${SITE_URL}/og-image.png`],
    description:
      product.description ||
      `${product.title}${brandName ? ` by ${brandName}` : ''} - ${categoryName} supplied by Tawwakal Marine & Automation.`,
    sku: product.sku || product.partNumber || `TA-${slug.toUpperCase().slice(0, 20)}`,
    ...(partNumber ? { mpn: partNumber } : {}),
    ...(product.modelNumber ? { model: product.modelNumber } : {}),
    category: categoryName,
    itemCondition: resolvedItemCondition,
    url: canonicalUrl,
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
  };

  if (brandName) {
    productData['brand'] = {
      '@type': 'Brand',
      name: brandName,
    };
  }

  // Only emit Offer when an explicit numeric price exists so Search Console does not flag Missing field 'price'
  if (product.price && product.price > 0) {
    const validUntil = new Date();
    validUntil.setFullYear(validUntil.getFullYear() + 1);

    productData['offers'] = {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'USD',
      price: product.price.toFixed(2),
      priceValidUntil: validUntil.toISOString().split('T')[0],
      availability:
        product.availability === 'out-of-stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      itemCondition: resolvedItemCondition,
      seller: {
        '@type': 'Organization',
        name: 'Tawwakal Marine & Automation',
        url: SITE_URL,
      },
    };
  }

  if (reviewCount > 0 && product.reviews) {
    const totalRating = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    productData['aggregateRating'] = {
      '@type': 'AggregateRating',
      ratingValue: (totalRating / reviewCount).toFixed(1),
      reviewCount,
      bestRating: '5',
      worstRating: '1',
    };

    productData['review'] = product.reviews.slice(0, 5).map(r => ({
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
      ...(r.date ? { datePublished: new Date(r.date).toISOString().split('T')[0] } : {}),
    }));
  }

  const faqs = buildProductFaqs(product);
  const faqData =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productData) }}
      />
      {faqData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
        />
      )}
    </>
  );
}

