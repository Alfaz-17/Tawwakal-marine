import Link from 'next/link'
import { findRelatedBlogs } from '@/lib/related-blogs'

export function collectionFacts(products: any[]) {
  const categories = new Map<string, { name: string; slug: string }>()
  const brands = new Set<string>()
  for (const product of products) {
    if (product.category?.slug && product.category?.name) categories.set(product.category.slug, product.category)
    const brand = product.brand?.name || product.brandName
    if (brand) brands.add(brand)
  }
  return { categories: [...categories.values()], brands: [...brands] }
}

export function CollectionLinks({ products, blogs, kind }: { products: any[]; blogs: any[]; kind: 'brand' | 'category' }) {
  const { categories, brands } = collectionFacts(products)
  const matchedBlogs = new Map<string, any>()
  for (const product of products) {
    for (const blog of findRelatedBlogs(product, blogs)) matchedBlogs.set(blog.slug, blog)
  }
  const links = [
    ...(kind === 'brand' ? categories.map(c => ({ label: c.name, href: `/products/${encodeURIComponent(c.slug)}` })) : []),
    ...(kind === 'category' ? brands.map(name => ({ label: name, href: `/brand/${encodeURIComponent(name)}` })) : []),
    ...[...matchedBlogs.values()].slice(0, 6).map(b => ({ label: b.title, href: `/blog/${encodeURIComponent(b.slug)}` })),
  ]
  if (!links.length && products.length <= 24) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-8" aria-label="Related catalog and guides">
      <h2 className="text-xl font-bold text-[#0B153B] mb-4">Related catalog and technical guides</h2>
      <ul className="flex flex-wrap gap-3">
        {links.map(link => <li key={link.href}><Link className="text-sm font-semibold text-[#008C95] hover:underline" href={link.href}>{link.label}</Link></li>)}
      </ul>
      {kind === 'category' && products.length > 24 && (
        <details className="mt-6">
          <summary className="cursor-pointer font-semibold text-[#0B153B]">All equipment in this category ({products.length})</summary>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {products.map(p => <li key={p.slug || p._id}><Link className="text-sm text-[#008C95] hover:underline" href={`/product/${encodeURIComponent(p.slug || p._id)}`}>{p.title}</Link></li>)}
          </ul>
        </details>
      )}
    </section>
  )
}
