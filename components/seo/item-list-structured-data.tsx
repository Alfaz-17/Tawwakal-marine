import React from 'react';
import { normalizeProductImageSrc } from '@/lib/product-image';
import { SITE_CONTENT_UPDATED_ISO } from '@/lib/seo/product-seo';

type Product = {
  _id: string;
  title: string;
  slug?: string;
  image: string;
  category?: { name: string };
  brandName?: string;
};

type ItemListStructuredDataProps = {
  products: Product[];
  listName?: string;
  listUrl?: string;
  totalCount?: number;
  asCollectionPage?: boolean;
  description?: string;
};

// ItemList / CollectionPage Schema - helps Google & AI engines index category collections and product lists cleanly
export default function ItemListStructuredData({
  products,
  listName,
  listUrl,
  totalCount,
  asCollectionPage = false,
  description,
}: ItemListStructuredDataProps) {
  const safeProducts = Array.isArray(products) ? products : [];
  if (!asCollectionPage && safeProducts.length === 0) return null;

  const canonicalUrl = listUrl || 'https://tawwakalautomation.com/products';
  const name = listName || 'Marine & Industrial Equipment Inventory';

  const itemListData =
    safeProducts.length > 0
      ? {
          '@type': 'ItemList',
          name,
          url: canonicalUrl,
          numberOfItems: totalCount ?? safeProducts.length,
          itemListElement: safeProducts.slice(0, 30).map((product, index) => {
            const img = normalizeProductImageSrc(product.image) || '/product-placeholder.webp';
            return {
              '@type': 'ListItem',
              position: index + 1,
              name: product.title,
              url: `https://tawwakalautomation.com/product/${product.slug || product._id}`,
              image: img.startsWith('http') ? img : `https://tawwakalautomation.com${img}`,
            };
          }),
        }
      : undefined;

  const payload = asCollectionPage
    ? {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': canonicalUrl,
        url: canonicalUrl,
        name,
        ...(description ? { description } : {}),
        inLanguage: 'en',
        dateModified: SITE_CONTENT_UPDATED_ISO,
        isPartOf: {
          '@type': 'WebSite',
          name: 'Tawwakal Marine & Automation',
          url: 'https://tawwakalautomation.com',
        },
        provider: {
          '@type': 'Organization',
          name: 'Tawwakal Marine & Automation',
          url: 'https://tawwakalautomation.com',
        },
        ...(itemListData ? { mainEntity: itemListData } : {}),
      }
    : {
        '@context': 'https://schema.org',
        ...itemListData,
      };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload).replace(/</g, '\\u003c') }}
    />
  );
}
