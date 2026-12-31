'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { ArrowUpRight, Download, Search, X } from 'lucide-react';
import api from '@/lib/api';
import { SeoGeneratorSection } from '@/components/admin/seo-generator-section';
import {
  buildDefaultProductImageAlts,
  evaluateProductSeoReadiness,
  hasRealProductImage,
  resolveProductWarranty,
  SITE_URL,
} from '@/lib/seo/product-seo';

const fetcher = (url: string) => api.get(url, { bypassCache: true }).then((response) => response.data);

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  return `"${str.replace(/"/g, '""')}"`;
}

function toQuickForm(product: any) {
  return {
    title: product.title || '',
    brandName: product.brandName || product.brand?.name || '',
    partNumber: product.partNumber || '',
    modelNumber: product.modelNumber || '',
    categoryName: product.category?.name || '',
    division: product.division || 'both',
    condition: product.condition || 'refurbished-tested',
    specifications: product.specifications || {},
    price: product.price ?? null,
    warranty: resolveProductWarranty(product.warranty),
    testingStatus: product.testingStatus || '',
    stockQuantity: product.stockQuantity ?? null,
    datasheetUrl: product.datasheetUrl || '',
    metaTitle: product.metaTitle || '',
    metaDescription: product.metaDescription || '',
    slug: product.slug || '',
    description: product.description || '',
    summary: product.summary || '',
    focusKeyword: product.focusKeyword || '',
    secondaryKeywords: Array.isArray(product.secondaryKeywords) ? product.secondaryKeywords : [],
    altPartNumbers:
      Array.isArray(product.alternatePartNumbers) && product.alternatePartNumbers.length
        ? product.alternatePartNumbers
        : Array.isArray(product.altPartNumbers)
          ? product.altPartNumbers
          : [],
    faq: Array.isArray(product.faq) ? product.faq : [],
    imageAlts: Array.isArray(product.imageAlts) ? product.imageAlts : [],
    seoApproved: Boolean(product.seoApproved),
    seoGeneratedAt: product.seoGeneratedAt || '',
    seoPromptVersion: product.seoPromptVersion || 'v2',
  };
}

export default function AdminSeoCenterPage() {
  const { data, error, mutate } = useSWR('/products?includeUnpublished=true', fetcher, { revalidateOnFocus: false });
  const products = useMemo(() => (Array.isArray(data) ? data : []), [data]);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'needs-work' | 'all' | 'ready'>('needs-work');
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [quickForm, setQuickForm] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [migratingSlugs, setMigratingSlugs] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleMigrateSlugs = async () => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Only broken or malformed slugs will be fixed and redirected (308). Continue?')
    ) {
      return;
    }
    setMigratingSlugs(true);
    setSaveMessage(null);
    try {
      const res = await api.get('/migrate-slugs', { bypassCache: true });
      await mutate();
      const count = res?.data?.productCount ?? 0;
      setSaveMessage({
        type: 'success',
        text: count > 0
          ? `Fixed ${count} product slug(s) and preserved old URLs for 308 permanent redirects.`
          : 'All product slugs already follow the clean hyphenated + part-number format.',
      });
    } catch (err: any) {
      setSaveMessage({
        type: 'error',
        text: err?.response?.data?.error || err?.message || 'Could not migrate legacy slugs.',
      });
    } finally {
      setMigratingSlugs(false);
    }
  };

  const audited = useMemo(
    () => products.map((product: any) => ({ product, report: evaluateProductSeoReadiness(product) })),
    [products]
  );

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return audited
      .filter(({ product, report }) => {
        const matchesQuery =
          !term ||
          [product.title, product.partNumber, product.modelNumber, product.brandName, product.focusKeyword, product.slug].some((value) =>
            String(value || '').toLowerCase().includes(term)
          );
        const matchesTab =
          tab === 'all' ||
          (tab === 'needs-work' && report.score < report.maxScore) ||
          (tab === 'ready' && report.score === report.maxScore);
        return matchesQuery && matchesTab;
      })
      .sort((a, b) => a.report.score - b.report.score);
  }, [audited, query, tab]);

  const counts = useMemo(
    () => ({
      all: audited.length,
      needs: audited.filter(({ report }) => report.score < report.maxScore).length,
      ready: audited.filter(({ report }) => report.score === report.maxScore).length,
      draft: products.filter((product: any) => !product.seoApproved).length,
    }),
    [audited, products]
  );

  const openQuickEditor = (product: any) => {
    setSaveMessage(null);
    setEditingProduct(product);
    setQuickForm(toQuickForm(product));
  };

  const handleQuickSave = async () => {
    if (!editingProduct || !quickForm) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const imageCount = (editingProduct.image ? 1 : 0) + (Array.isArray(editingProduct.images) ? editingProduct.images.length : 0);
      const payload: Record<string, any> = {
        metaTitle: quickForm.metaTitle,
        metaDescription: quickForm.metaDescription,
        description: quickForm.description,
        summary: quickForm.summary,
        focusKeyword: quickForm.focusKeyword,
        secondaryKeywords: quickForm.secondaryKeywords,
        altPartNumbers: quickForm.altPartNumbers,
        alternatePartNumbers: quickForm.altPartNumbers,
        faq: quickForm.faq,
        imageAlts:
          Array.isArray(quickForm.imageAlts) && quickForm.imageAlts.length >= imageCount
            ? quickForm.imageAlts
            : buildDefaultProductImageAlts({ ...editingProduct, ...quickForm }, imageCount),
        seoApproved: Boolean(quickForm.seoApproved),
        seoGeneratedAt: quickForm.seoGeneratedAt || undefined,
        seoPromptVersion: quickForm.seoPromptVersion || 'v3',
      };
      if (!editingProduct.slug && quickForm.slug?.trim()) {
        payload.slug = quickForm.slug.trim();
      }
      await api.put(`/products/${editingProduct._id}`, payload);
      await mutate();
      setSaveMessage({ type: 'success', text: `Saved SEO updates for "${editingProduct.title}".` });
      setEditingProduct(null);
      setQuickForm(null);
    } catch (err: any) {
      setSaveMessage({ type: 'error', text: err?.response?.data?.error || err?.message || 'Could not save SEO updates.' });
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'URL',
      'Product',
      'Brand',
      'Part Number',
      'Readiness Score',
      'Focus Keyword',
      'Meta Title',
      'Meta Description',
      'SEO Approved',
      'Missing Checks',
    ];
    const csvRows = audited.map(({ product, report }) => [
      `${SITE_URL}/product/${product.slug || product._id}`,
      product.title,
      product.brandName || product.brand?.name || '',
      product.partNumber || product.modelNumber || '',
      `${report.score}/${report.maxScore}`,
      product.focusKeyword || '',
      product.metaTitle || '',
      product.metaDescription || '',
      product.seoApproved ? 'Yes' : 'No',
      report.missingLabels.join('; '),
    ]);
    const csv = [headers, ...csvRows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `tawwakal-seo-audit-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!data && !error) return <div className="animate-pulse text-xs font-bold uppercase tracking-widest">Loading SEO audit…</div>;
  if (error) return <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-800">Could not load product SEO data. Refresh the page or check your admin connection.</div>;

  return (
    <main className="space-y-8 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-bold uppercase tracking-tight text-primary">SEO Center</h1>
          <p className="mt-2 text-xs text-slate-600">
            Uses the same 6 readiness checks shown on the Product List. Generate, review, and approve SEO drafts in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={migratingSlugs}
            onClick={handleMigrateSlugs}
            className="inline-flex items-center gap-2 border border-[#008C95] bg-white px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#008C95] hover:bg-[#008C95] hover:text-white disabled:opacity-50"
          >
            {migratingSlugs ? 'Fixing Slugs…' : 'Fix Legacy Slugs'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 border border-border bg-white px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-primary hover:border-accent"
          >
            <Download className="h-3.5 w-3.5" /> Export Audit CSV
          </button>
          <Link href="/admin/products/new" className="inline-flex items-center gap-2 bg-primary px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-white">
            Add product
          </Link>
        </div>
      </header>

      {saveMessage && (
        <div
          className={`border-l-4 p-4 text-xs font-semibold ${
            saveMessage.type === 'success' ? 'border-green-500 bg-green-50 text-green-800' : 'border-red-500 bg-red-50 text-red-800'
          }`}
        >
          {saveMessage.text}
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Products', counts.all],
          ['Need SEO work (< 6/6)', counts.needs],
          ['Unapproved SEO drafts', counts.draft],
          ['Ready (6/6 checks)', counts.ready],
        ].map(([label, value]) => (
          <div key={label} className="border border-border bg-white p-5">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</div>
            <div className="mt-2 text-2xl font-bold text-primary">{value}</div>
          </div>
        ))}
      </section>

      <section className="border border-border bg-slate-50 p-4 text-[11px] text-slate-700">
        <strong className="uppercase tracking-wider text-primary">What the 6/6 score checks:</strong>{' '}
        (1) Published &amp; indexable, (2) Real photo, (3) Part / Model ID, (4) Clean URL slug, (5) Focus keyword, (6) Approved meta title &amp; description.
      </section>

      <section className="space-y-5 border border-border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            {([
              ['needs-work', `Needs work (${counts.needs})`],
              ['all', `All (${counts.all})`],
              ['ready', `Ready 6/6 (${counts.ready})`],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`border px-3 py-2 text-[10px] font-bold uppercase ${tab === id ? 'border-primary bg-primary text-white' : 'border-border text-slate-600'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="border border-border py-3 pl-9 pr-3 text-xs"
              placeholder="Search name, part #, keyword..."
            />
          </label>
        </div>

        <p className="text-[10px] text-slate-500">
          “Ready 6/6” means all site SEO checks pass. Use Google Search Console in Products to verify live Google indexing.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-widest text-slate-500">
                <th className="py-3 pr-4">Product</th>
                <th className="px-4 py-3">Readiness</th>
                <th className="px-4 py-3">Missing Checks</th>
                <th className="py-3 pl-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ product, report }) => {
                const liveUrl = `${SITE_URL}/product/${product.slug || product._id}`;
                const richTestUrl = `https://search.google.com/test/rich-results?url=${encodeURIComponent(liveUrl)}`;
                return (
                  <tr key={product._id}>
                    <td className="py-4 pr-4">
                      <div className="font-bold text-primary">{product.title}</div>
                      <div className="mt-1 text-[10px] text-slate-500">
                        {product.brandName || product.brand?.name || 'Brand missing'} · {product.partNumber || product.modelNumber || product.sku || 'Part # missing'}
                      </div>
                      {product.focusKeyword && (
                        <div className="mt-0.5 text-[10px] text-[#008C95]">KW: {product.focusKeyword}</div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-xs font-bold ${report.score === report.maxScore ? 'text-green-700' : 'text-amber-700'}`}>
                        {report.score}/{report.maxScore} checks
                      </span>
                      <div className="mt-1 text-[10px] text-slate-500">{product.seoApproved ? 'SEO approved' : 'Draft / not approved'}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex max-w-md flex-wrap gap-1">
                        {report.checks
                          .filter((check) => !check.pass)
                          .map((check) => (
                            <span key={check.label} title={check.hint} className="rounded bg-amber-50 px-2 py-1 text-[9px] font-semibold text-amber-800">
                              {check.label}
                            </span>
                          ))}
                        {report.score === report.maxScore && (
                          <span className="rounded bg-green-50 px-2 py-1 text-[9px] font-semibold text-green-800">All 6 checks passed</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 pl-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openQuickEditor(product)}
                          className="bg-[#008C95] px-3 py-1.5 text-[10px] font-bold uppercase text-white hover:bg-primary"
                        >
                          Quick SEO
                        </button>
                        <a
                          href={richTestUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-border px-2.5 py-1.5 text-[10px] font-bold uppercase text-slate-700 hover:border-accent"
                        >
                          Rich Test
                        </a>
                        <Link href={`/admin/products/${product._id}`} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-primary underline">
                          Full edit <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No products match this view.</p>}
      </section>

      {editingProduct && quickForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-4xl border border-border bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-white p-5">
              <div>
                <h2 className="text-base font-bold uppercase tracking-tight text-primary">Quick SEO — {editingProduct.title}</h2>
                <p className="text-[11px] text-slate-500">Generate with AI, verify facts, check Approved, and save directly.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setQuickForm(null);
                }}
                className="p-2 text-slate-500 hover:text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-6 p-5">
              {saveMessage?.type === 'error' && (
                <p className="border border-red-200 bg-red-50 p-3 text-xs text-red-800">{saveMessage.text}</p>
              )}
              <SeoGeneratorSection
                facts={quickForm}
                value={quickForm}
                setValue={setQuickForm}
                productId={editingProduct._id}
                hasPhoto={hasRealProductImage(editingProduct)}
              />
              <div className="flex justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setQuickForm(null);
                  }}
                  className="border border-border px-5 py-2.5 text-xs font-bold uppercase text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleQuickSave}
                  className="bg-primary px-6 py-2.5 text-xs font-bold uppercase text-white hover:bg-accent disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save SEO'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
