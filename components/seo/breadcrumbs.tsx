import React from 'react';
import Link from 'next/link';

type BreadcrumbItem = {
  label: string;
  href: string;
};

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
};

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  // Add Home to the beginning
  const allItems = [
    { label: 'Home', href: '/' },
    ...items
  ];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": allItems.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.label,
      "item": `https://tawwakalautomation.com${item.href}`
    }))
  };

  return (
    <nav aria-label="Breadcrumb" className="w-full min-w-0 mb-3 sm:mb-6 overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ol className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        {allItems.map((item, index) => (
          <li key={`${item.href}-${index}`} className="inline-flex items-center gap-1.5 min-w-0">
            {index > 0 && <span className="text-slate-300 select-none">/</span>}
            {index === allItems.length - 1 ? (
              <span className="text-[#0B153B] font-extrabold truncate max-w-[180px] sm:max-w-[360px]" aria-current="page" title={item.label}>
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="hover:text-[#008C95] transition-colors inline-flex items-center gap-1 shrink-0 truncate max-w-[130px] sm:max-w-none"
                title={item.label}
              >
                <span className="truncate">{item.label}</span>
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
