import React from 'react';

type BlogStructuredDataProps = {
  blog: {
    title: string;
    excerpt?: string;
    image?: string;
    date?: string;
    updatedAt?: string;
    author?: string;
  };
  slug: string;
};

export default function BlogStructuredData({ blog, slug }: BlogStructuredDataProps) {
  const imageUrl = blog.image
    ? (blog.image.startsWith('http') ? blog.image : `https://tawwakalautomation.com${blog.image}`)
    : 'https://tawwakalautomation.com/og-image.png';

  const articleUrl = `https://tawwakalautomation.com/blog/${slug}`;

  const toSafeIso = (val?: string): string | undefined => {
    if (!val) return undefined;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
  };

  const publishedIso = toSafeIso(blog.date);
  const modifiedIso = toSafeIso(blog.updatedAt || blog.date);

  const articleData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": blog.title,
    "image": [imageUrl],
    ...(publishedIso ? { "datePublished": publishedIso } : {}),
    ...(modifiedIso ? { "dateModified": modifiedIso } : {}),
    "author": [{
      "@type": "Organization",
      "name": "Tawwakal Marine & Automation",
      "url": "https://tawwakalautomation.com"
    }],
    "publisher": {
      "@type": "Organization",
      "name": "Tawwakal Marine & Automation",
      "url": "https://tawwakalautomation.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://tawwakalautomation.com/icon-512.png",
        "width": 512,
        "height": 512
      }
    },
    ...(blog.excerpt ? { "description": blog.excerpt } : {}),
    "url": articleUrl,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": articleUrl
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData) }}
    />
  );
}
