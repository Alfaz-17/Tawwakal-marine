"use client"

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { isNextImageOptimizable } from '@/lib/product-image';
import { ChevronLeft, Calendar, User } from 'lucide-react';
import Breadcrumbs from '@/components/seo/breadcrumbs';

export default function BlogDetailContent({ blog, relatedProducts = [] }: { blog: any; relatedProducts?: any[] }) {
  const formattedDate = blog?.date && !isNaN(new Date(blog.date).getTime())
    ? new Date(blog.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Technical Briefing';

  return (
    <main className="min-h-screen pb-16">
      {/* Blog Hero Header */}
      <header className="relative pt-8 sm:pt-10 pb-6 bg-[#0B153B] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#008C95] uppercase tracking-wider mb-4 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Articles
          </Link>
          <h1 className="font-sans font-black text-2xl sm:text-3xl md:text-4xl uppercase tracking-tight leading-tight mb-4">
            {blog.title}
          </h1>
          <div className="flex flex-wrap items-center gap-5 text-white/70 text-xs font-semibold uppercase tracking-wider border-t border-white/10 pt-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#008C95]" />
              {formattedDate}
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-[#008C95]" />
              Tawwakal Technical Desk
            </div>
          </div>
        </div>
      </header>

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8">
        <Breadcrumbs
          items={[
            { label: 'Blog', href: '/blog' },
            { label: blog.title, href: `/blog/${blog.slug || blog._id}` },
          ]}
        />
        {blog.image && (
          <div className="aspect-[16/9] relative rounded-2xl overflow-hidden border border-[#E2E8F0] shadow-sm mb-8 bg-muted">
            <Image
              src={blog.image}
              alt={blog.title}
              fill
              preload
              sizes="(max-width: 768px) 92vw, 896px"
              unoptimized={!isNextImageOptimizable(blog.image)}
              className="object-cover"
            />
          </div>
        )}

        <div className="prose max-w-none text-foreground/85 leading-relaxed text-xs sm:text-sm space-y-4">
          <div className="p-5 rounded-2xl bg-[#FAF8F5] border-l-4 border-[#008C95] text-sm sm:text-base font-medium text-[#0B153B]">
            {blog.excerpt}
          </div>
          
          <div 
            className="space-y-4 text-xs sm:text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ 
              __html: blog.content || `<p>${blog.excerpt}</p><p>For further technical guidance regarding this equipment topic or specific spare parts availability, contact the Tawwakal Automation sales team.</p>` 
            }} 
          />
        </div>
        
        {/* Author & CTA Footer */}
        <div className="mt-12 p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B153B] text-[#008C95] flex items-center justify-center font-bold text-xs shrink-0">
              TA
            </div>
            <div>
              <h2 className="font-bold text-[#0B153B] uppercase text-xs">Tawwakal Marine &amp; Automation</h2>
              <p className="text-[11px] text-muted-foreground">Marine &amp; Industrial Equipment Supplier</p>
            </div>
          </div>
          <Link 
            href="/contact" 
            className="px-5 py-2.5 bg-[#008C95] hover:bg-[#007077] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shadow-sm shrink-0"
          >
            Enquire About This Subject
          </Link>
        </div>
        {relatedProducts.length > 0 && (
          <section className="mt-8 border-t border-[#E2E8F0] pt-6">
            <h2 className="text-lg font-bold text-[#0B153B] mb-3">Related equipment</h2>
            <ul className="space-y-2 text-sm text-[#008C95]">
              {relatedProducts.map(product => (
                <li key={product.slug}>
                  <Link className="font-semibold hover:underline" href={`/product/${encodeURIComponent(product.slug)}`}>{product.title}</Link>
                  {product.brand && <> · <Link className="hover:underline" href={`/brand/${encodeURIComponent(product.brand)}`}>{product.brand}</Link></>}
                  {product.categorySlug && <> · <Link className="hover:underline" href={`/products/${encodeURIComponent(product.categorySlug)}`}>{product.category}</Link></>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </main>
  );
}
