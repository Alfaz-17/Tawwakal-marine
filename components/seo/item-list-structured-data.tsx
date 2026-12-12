import React from 'react';
import { normalizeProductImageSrc } from '@/lib/product-image';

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
};

// ItemList Schema - tells Google this page has a list of products
// This helps get product listings shown as rich results in search
export default function ItemListStructuredData({ products, listName, listUrl, totalCount }: ItemListStructuredDataProps) {
  if (!products || products.length === 0) return null;

  const itemListData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": listName || "Marine & Industrial Equipment Inventory",
    "url": listUrl || "https://tawwakalautomation.com/products",
    "numberOfItems": totalCount ?? products.length,
    "itemListElement": products.slice(0, 30).map((product, index) => {
      const img = normalizeProductImageSrc(product.image) || '/og-image.png';
      return {
        "@type": "ListItem",
        "position": index + 1,
        "name": product.title,
        "url": `https://tawwakalautomation.com/product/${product.slug || product._id}`,
        "image": img.startsWith('http') ? img : `https://tawwakalautomation.com${img}`,
      };
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListData) }}
    />
  );
}
