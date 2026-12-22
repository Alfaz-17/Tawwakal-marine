import React from 'react';
import { buildProductStructuredDataPayload } from '@/lib/seo/product-seo';
import { getProductGalleryImages } from '@/lib/product-image';

type ProductStructuredDataProps = {
  product: {
    _id?: string;
    slug?: string;
    title: string;
    description?: string;
    image?: string;
    images?: string[];
    category?: any;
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
    updatedAt?: string;
    createdAt?: string;
    seoLastUpdated?: string;
    seoGeneratedAt?: string;
  };
  slug: string;
};

export default function ProductStructuredData({ product, slug }: ProductStructuredDataProps) {
  const galleryImages = getProductGalleryImages(product);
  const { primarySchema, faqSchema } = buildProductStructuredDataPayload(product, slug, galleryImages);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(primarySchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
    </>
  );
}

