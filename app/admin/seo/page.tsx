'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { ArrowUpRight, Search } from 'lucide-react';
import api from '@/lib/api';
import { hasRealProductImage, isProductIndexable } from '@/lib/seo/product-seo';

const fetcher = (url: string) => api.get(url, { bypassCache: true }).then((response) => response.data);

function audit(product: any) {
  const checks = [
    { label: 'Published', pass: !product.status || product.status === 'published' },
    { label: 'Real photo', pass: hasRealProductImage(product) },
    { label: 'Part number', pass: Boolean(product.partNumber || product.modelNumber || product.sku) },
    { label: 'Approved title + description', pass: Boolean(product.seoApproved && product.metaTitle?.trim() && product.metaDescription?.trim()) },
    { label: 'Focus keyword', pass: Boolean(product.focusKeyword?.trim()) },
    { label: 'Indexable content', pass: isProductIndexable(product) },
  ];
  return { checks, score: checks.filter((check) => check.pass).length };
}

export default function AdminSeoCenterPage() {
  const { data, error } = useSWR('/products?includeUnpublished=true', fetcher, { revalidateOnFocus: false });
  const products = Array.isArray(data) ? data : [];
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'needs-work' | 'all' | 'ready'>('needs-work');

  const rows = useMemo(() => products.map((product: any) => ({ product, report: audit(product) }))
    .filter(({ product, report }: any) => {
      const term = query.trim().toLowerCase();
      const matchesQuery = !term || [product.title, product.partNumber, product.brandName, product.focusKeyword].some((value) => String(value || '').toLowerCase().includes(term));
      const matchesTab = tab === 'all' || (tab === 'needs-work' && report.score < 6) || (tab === 'ready' && report.score === 6);
      return matchesQuery && matchesTab;
    }).sort((a: any, b: any) => a.report.score - b.report.score), [products, query, tab]);

  const counts = useMemo(() => ({
    all: products.length,
    needs: products.filter((product: any) => audit(product).score < 6).length,
    ready: products.filter((product: any) => audit(product).score === 6).length,
    draft: products.filter((product: any) => !product.seoApproved).length,
  }), [products]);

  if (!data && !error) return <div className="animate-pulse text-xs font-bold uppercase tracking-widest">Loading SEO audit…</div>;
  if (error) return <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-800">Could not load product SEO data. Refresh the page or check your admin connection.</div>;

  return <main className="space-y-8 pb-16">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6"><div><h1 className="text-3xl font-bold uppercase tracking-tight text-primary">SEO Center</h1><p className="mt-2 text-xs text-slate-600">Review SEO drafts and site readiness for every product in one place.</p></div><Link href="/admin/products/new" className="inline-flex items-center gap-2 bg-primary px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-white">Add product</Link></header>

    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[['Products', counts.all], ['Need SEO work', counts.needs], ['SEO drafts to review', counts.draft], ['Site checks passed', counts.ready]].map(([label, value]) => <div key={label} className="border border-border bg-white p-5"><div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</div><div className="mt-2 text-2xl font-bold text-primary">{value}</div></div>)}
    </section>

    <section className="space-y-5 border border-border bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex gap-2">{([['needs-work', `Needs work (${counts.needs})`], ['all', `All (${counts.all})`], ['ready', `Ready (${counts.ready})`]] as const).map(([id, label]) => <button key={id} onClick={() => setTab(id)} className={`border px-3 py-2 text-[10px] font-bold uppercase ${tab === id ? 'border-primary bg-primary text-white' : 'border-border text-slate-600'}`}>{label}</button>)}</div><label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} className="border border-border py-3 pl-9 pr-3 text-xs" placeholder="Search products" /></label></div>
      <p className="text-[10px] text-slate-500">“Ready” means the checks below pass on this site. It does not confirm Google has indexed the page; use Google Search Console for that.</p>
      <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-border text-[10px] uppercase tracking-widest text-slate-500"><th className="py-3 pr-4">Product</th><th className="px-4 py-3">Readiness</th><th className="px-4 py-3">Checks to review</th><th className="py-3 pl-4">Action</th></tr></thead><tbody className="divide-y divide-border">{rows.map(({ product, report }: any) => <tr key={product._id}><td className="py-4 pr-4"><div className="font-bold text-primary">{product.title}</div><div className="mt-1 text-[10px] text-slate-500">{product.brandName || product.brand?.name || 'Brand missing'} · {product.partNumber || product.modelNumber || 'Part number missing'}</div></td><td className="px-4 py-4"><span className={`text-xs font-bold ${report.score === 6 ? 'text-green-700' : 'text-amber-700'}`}>{report.score}/6 checks</span><div className="mt-1 text-[10px] text-slate-500">{product.seoApproved ? 'SEO approved' : 'Draft / not approved'}</div></td><td className="px-4 py-4"><div className="flex max-w-md flex-wrap gap-1">{report.checks.filter((check: any) => !check.pass).map((check: any) => <span key={check.label} className="rounded bg-amber-50 px-2 py-1 text-[9px] font-semibold text-amber-800">{check.label}</span>)}{report.score === 6 && <span className="rounded bg-green-50 px-2 py-1 text-[9px] font-semibold text-green-800">All site checks passed</span>}</div></td><td className="py-4 pl-4"><Link href={`/admin/products/${product._id}`} className="inline-flex items-center gap-2 text-[10px] font-bold uppercase text-[#008C95]">Review / edit <ArrowUpRight className="h-3.5 w-3.5" /></Link></td></tr>)}</tbody></table></div>
      {rows.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No products match this view.</p>}
    </section>
  </main>;
}
