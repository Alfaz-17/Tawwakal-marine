"use client"

import React, { useDeferredValue, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash2, Search, Star } from 'lucide-react';
import api from '@/lib/api';
import useSWR from 'swr';
import { ProductCsvImport } from '@/components/admin/product-csv-import';
import { ProductImage } from '@/components/common/product-image';
import { hasRealProductImage, isProductIndexable } from '@/lib/seo/product-seo';

const fetcher = (url: string) => api.get(url, { bypassCache: true }).then(res => res.data);

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'verified', label: 'Verified' },
  { id: 'research-candidate', label: 'Research Candidate' },
  { id: 'archived', label: 'Archived' },
] as const;

function getEffectiveStatus(product: any): string {
  return product?.status || 'published';
}

function getSeoReadiness(product: any) {
  const published = getEffectiveStatus(product) === 'published';
  const imageReady = hasRealProductImage(product);
  const approvedMeta = product?.seoApproved === true && Boolean(product?.metaTitle?.trim()) && Boolean(product?.metaDescription?.trim());
  const crawlReady = published && !product?.noindex && imageReady && isProductIndexable(product);
  const checks = [published, imageReady, Boolean(product?.partNumber || product?.sku), approvedMeta, Boolean(product?.slug), !product?.noindex];
  return {
    score: checks.filter(Boolean).length,
    crawlReady,
    imageReady,
    approvedMeta,
    schemaType: Array.isArray(product?.reviews) && product.reviews.some((review: any) => Number(review?.rating) > 0) ? 'Product schema' : 'WebPage schema',
  };
}

export default function AdminProductListPage() {
  const { data: productsData, error: prodError, mutate: mutateProducts } = useSWR(
    "/products?includeUnpublished=true",
    fetcher,
    { revalidateOnFocus: false, dedupingInterval: 10000 }
  );
  const { data: categoriesData } = useSWR("/categories", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  });

  const products = useMemo(() => (Array.isArray(productsData) ? productsData : []), [productsData]);
  const categories = useMemo(() => (Array.isArray(categoriesData) ? categoriesData : []), [categoriesData]);

  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;
  const [message, setMessage] = useState({ type: '', text: '' });
  const { data: gscStatus, mutate: refreshGscStatus } = useSWR('/admin/search-console/status', fetcher, { revalidateOnFocus: false });
  const [isInspectingGsc, setIsInspectingGsc] = useState(false);
  const [gscByUrl, setGscByUrl] = useState<Record<string, any>>({});
  const [gscPerformanceByUrl, setGscPerformanceByUrl] = useState<Record<string, any>>({});

  const isLoading = !prodError && productsData === undefined;

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: products.length,
      published: 0,
      verified: 0,
      'research-candidate': 0,
      archived: 0,
    };
    for (const p of products) {
      const s = getEffectiveStatus(p);
      counts[s] = (counts[s] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return products.filter((product: any) => {
      const matchesSearch = !term ||
                           product.title?.toLowerCase().includes(term) ||
                           product.partNumber?.toLowerCase().includes(term) ||
                           product.modelNumber?.toLowerCase().includes(term) ||
                           product.sku?.toLowerCase().includes(term) ||
                           product.brandName?.toLowerCase().includes(term) ||
                           (product.brand?.name && product.brand.name.toLowerCase().includes(term)) ||
                           product.description?.toLowerCase().includes(term);
      const matchesCategory = !selectedCategory || product.category?._id === selectedCategory;
      const effectiveStatus = getEffectiveStatus(product);
      const matchesStatus = selectedStatus === 'all' || effectiveStatus === selectedStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, deferredSearch, selectedCategory, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, safePage]);

  const handleStatusChange = async (productId: string, nextStatus: string) => {
    const previous = products;
    mutateProducts(
      previous.map((p: any) => (p._id === productId ? { ...p, status: nextStatus } : p)),
      { revalidate: false }
    );
    setMessage({ type: 'success', text: `Product status updated to ${nextStatus}.` });
    try {
      await api.put(`/products/${productId}`, { status: nextStatus });
    } catch (error: any) {
      mutateProducts(previous, { revalidate: false });
      setMessage({ type: 'error', text: error?.response?.data?.error || 'Could not update product status.' });
    }
  };

  const handleToggleFeatured = async (product: any) => {
    const previous = products;
    const updatedFeatured = !product.featured;
    mutateProducts(
      previous.map((p: any) => (p._id === product._id ? { ...p, featured: updatedFeatured } : p)),
      { revalidate: false }
    );
    setMessage({ type: 'success', text: `Product ${updatedFeatured ? 'marked as featured' : 'removed from featured'}.` });
    try {
      await api.post(`/products/toggle/${product._id}`);
    } catch (error) {
      console.error("Error toggling featured", error);
      mutateProducts(previous, { revalidate: false });
      setMessage({ type: 'error', text: 'Could not update. Please try again.' });
    }
  };

  const handleDelete = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    const previous = products;
    mutateProducts(
      previous.filter((p: any) => p._id !== productId),
      { revalidate: false }
    );
    setMessage({ type: 'success', text: 'Product deleted.' });
    try {
      await api.delete(`/products/${productId}`);
    } catch (error) {
      mutateProducts(previous, { revalidate: false });
      setMessage({ type: 'error', text: 'Could not delete. Please try again.' });
    }
  };

  const inspectGoogle = async () => {
    setIsInspectingGsc(true);
    try {
      const urls = paginatedProducts.filter((p: any) => getEffectiveStatus(p) === 'published').slice(0, 10).map((p: any) => `https://tawwakalautomation.com/product/${p.slug || p._id}`);
      if (!urls.length) throw new Error('No published products on this page to inspect.');
      const { data } = await api.post('/admin/search-console/inspect', { urls });
      setGscByUrl(Object.fromEntries((data.results || []).map((x: any) => [x.url, x])));
      setGscPerformanceByUrl(Object.fromEntries((data.performance || []).map((x: any) => [x.keys?.[0], x])));
      setMessage({ type: 'success', text: `Google inspected ${data.results?.length || 0} product URLs. Search clicks and impressions are shown where Google has data.` });
    } catch (error: any) {
      setMessage({ type: 'error', text: error?.response?.data?.error || error.message || 'Could not inspect product URLs.' });
    } finally { setIsInspectingGsc(false); }
  };

  if (isLoading) return <div className="text-xs font-bold uppercase tracking-widest animate-pulse">Loading Products...</div>;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between border-b border-border pb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary uppercase tracking-tighter">All Products</h1>
          <p className="text-xs font-bold text-accent uppercase tracking-[0.3em] mt-2">Manage Your Products & Parts</p>
        </div>
        <Link 
          href="/admin/products/new" 
          className="px-8 py-4 bg-primary text-white text-[10px] font-bold uppercase tracking-widest hover:bg-accent transition-all shadow-xl flex items-center gap-3"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </Link>
      </div>

      {message.text && (
        <div className={`p-4 text-xs font-bold uppercase tracking-widest border-l-4 ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-500' : 'bg-red-50 text-red-700 border-red-500'}`}>
          {message.text}
        </div>
      )}

      <ProductCsvImport
        products={products}
        categories={categories}
        onImported={() => mutateProducts()}
      />

      <section className="flex flex-wrap items-center justify-between gap-4 border border-border bg-white p-5">
        <div><h2 className="text-xs font-bold uppercase tracking-wider text-primary">Google Search Console</h2><p className="mt-1 text-[10px] text-slate-600">{gscStatus?.connected ? `Connected to ${gscStatus.propertyUrl}. Inspect up to 10 published products on the current page.` : gscStatus?.configurationReady ? 'Connect an authorized Google account to see actual index status and search performance.' : 'Google OAuth setup is needed before real index data can appear.'}</p></div>
        <div className="flex gap-2">{gscStatus?.connected ? <button type="button" disabled={isInspectingGsc} onClick={inspectGoogle} className="bg-primary px-4 py-2 text-[10px] font-bold uppercase text-white disabled:opacity-50">{isInspectingGsc ? 'Checking Google…' : 'Inspect visible products'}</button> : gscStatus?.configurationReady ? <Link href="/api/admin/search-console/connect" className="bg-[#008C95] px-4 py-2 text-[10px] font-bold uppercase text-white">Connect Search Console</Link> : <span className="border px-3 py-2 text-[10px] font-bold uppercase text-slate-500">OAuth setup required</span>}<button type="button" onClick={() => refreshGscStatus()} className="border px-3 py-2 text-[10px] font-bold uppercase">Refresh status</button></div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map(tab => {
          const count = statusCounts[tab.id] || 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setSelectedStatus(tab.id); setCurrentPage(1); }}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-colors ${
                selectedStatus === tab.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-primary border-border hover:border-accent'
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-8 border border-border">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-primary uppercase tracking-widest block">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name or brand..."
                className="w-full pl-10 pr-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-primary uppercase tracking-widest block">Category</label>
            <select
              className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs uppercase font-bold tracking-widest"
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
            >
              <option value="">All Categories</option>
              {categories.map((cat: any) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>
      </div>

      <div className="bg-white border border-border overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-primary text-white text-[10px] font-bold uppercase tracking-widest">
                <th className="py-5 px-6">Product</th>
                <th className="py-5 px-6">Category</th>
                <th className="py-5 px-6">Status</th>
                <th className="py-5 px-6">SEO &amp; Google</th>
                <th className="py-5 px-6 text-center">Featured</th>
                <th className="py-5 px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedProducts.map((product: any) => {
                const status = getEffectiveStatus(product);
                const seoHealth = getSeoReadiness(product);
                return (
                <tr key={product._id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-6 px-6">
                    <div className="flex items-center gap-6">
                       <div className="w-16 h-16 bg-muted relative border border-border shrink-0 overflow-hidden">
                          <ProductImage
                            src={product.image}
                            alt={product.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                            fallbackClassName="object-contain bg-[#F1F6FA]"
                          />
                       </div>
                       <div>
                          <h4 className="font-bold text-primary uppercase tracking-tight text-sm mb-1">{product.title}</h4>
                          <div className="text-[10px] font-mono text-muted-foreground mb-1">
                            {product.brandName ? `${product.brandName} · ` : ''}
                            {product.partNumber || product.modelNumber || 'No part #'}
                          </div>
                          <p className="text-[10px] text-muted-foreground line-clamp-1 italic">{product.description}</p>
                       </div>
                    </div>
                  </td>
                  <td className="py-6 px-6">
                    <span className="px-3 py-1 bg-accent/10 border border-accent/20 text-accent text-[9px] font-extrabold uppercase tracking-widest">
                      {product.category?.name || 'Unassigned'}
                    </span>
                  </td>
                  <td className="py-6 px-6">
                    <select
                      value={status}
                      onChange={(e) => handleStatusChange(product._id, e.target.value)}
                      className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border rounded cursor-pointer ${
                        status === 'published'
                          ? 'bg-green-50 text-green-800 border-green-200'
                          : status === 'verified'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : status === 'archived'
                              ? 'bg-gray-100 text-gray-600 border-gray-300'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      <option value="research-candidate">Research Candidate</option>
                      <option value="verified">Verified</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>
                  <td className="py-6 px-6 min-w-56">
                    <div className="flex flex-col gap-1.5 text-[10px]">
                      <span className={`font-bold uppercase ${seoHealth.score >= 5 ? 'text-green-700' : 'text-amber-700'}`}>SEO readiness {seoHealth.score}/6</span>
                      <span className={seoHealth.crawlReady ? 'text-green-700' : 'text-amber-700'}>{seoHealth.crawlReady ? 'Ready for crawl' : 'Needs site fixes'}</span>
                      <span className="text-slate-600">Google index: not verified</span>
                      <span className="text-slate-600">{seoHealth.schemaType} · {seoHealth.imageReady ? 'Photo present' : 'Add product photo'}</span>
                      {gscByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`] && <><span className={gscByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`].verdict === 'PASS' ? 'text-green-700' : 'text-red-700'}>Google: {gscByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`].coverageState || gscByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`].verdict}</span><span className="text-slate-600">Rich results: {gscByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`].richResultsVerdict}</span>{gscPerformanceByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`] && <span className="text-slate-600">28-day clicks {gscPerformanceByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`].clicks} · impressions {gscPerformanceByUrl[`https://tawwakalautomation.com/product/${product.slug || product._id}`].impressions}</span>}</>}
                      {!seoHealth.approvedMeta && <span className="text-amber-700">SEO meta draft needs approval</span>}
                      <Link href={`/admin/products/${product._id}`} className="font-bold text-[#008C95] underline">Review SEO details</Link>
                    </div>
                  </td>
                  <td className="py-6 px-6 text-center">
                    <button
                      onClick={() => handleToggleFeatured(product)}
                      className={`p-2 transition-all duration-300 ${product.featured ? 'text-accent scale-125' : 'text-muted-foreground/30 hover:text-accent/50'}`}
                      title={product.featured ? "Featured Product" : "Mark as Featured"}
                    >
                      <Star className={`w-5 h-5 ${product.featured ? 'fill-accent' : ''}`} />
                    </button>
                  </td>
                  <td className="py-6 px-6">
                    <div className="flex items-center gap-4">
                      <Link href={`/admin/products/${product._id}`} className="p-2 text-primary hover:text-accent transition-colors">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="p-2 text-red-500 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filteredProducts.length > itemsPerPage && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/10 text-xs">
            <span className="text-muted-foreground font-semibold">
              Showing {(safePage - 1) * itemsPerPage + 1}–{Math.min(safePage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length} products
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 border border-border bg-white font-bold uppercase tracking-wider text-[10px] disabled:opacity-40 hover:border-accent"
              >
                Prev
              </button>
              <span className="px-2 font-bold text-primary text-[11px]">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 border border-border bg-white font-bold uppercase tracking-wider text-[10px] disabled:opacity-40 hover:border-accent"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
