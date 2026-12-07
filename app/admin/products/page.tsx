"use client"

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash2, Search, Star } from 'lucide-react';
import api from '@/lib/api';
import useSWR from 'swr';
import { ProductCsvImport } from '@/components/admin/product-csv-import';
import { ProductImage } from '@/components/common/product-image';

const fetcher = (url: string) => api.get(url).then(res => res.data);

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

export default function AdminProductListPage() {
  const { data: productsData, error: prodError, mutate: mutateProducts } = useSWR("/products?includeUnpublished=true", fetcher);
  const { data: categoriesData } = useSWR("/categories", fetcher);

  const products = Array.isArray(productsData) ? productsData : [];
  const categories = Array.isArray(categoriesData) ? categoriesData : [];

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [message, setMessage] = useState({ type: '', text: '' });

  const isLoading = !prodError && productsData === undefined;

  const filteredProducts = products.filter((product: any) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm ||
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

  const handleStatusChange = async (productId: string, nextStatus: string) => {
    try {
      await api.put(`/products/${productId}`, { status: nextStatus });
      mutateProducts();
      setMessage({ type: 'success', text: `Product status updated to ${nextStatus}.` });
    } catch (error: any) {
      setMessage({ type: 'error', text: error?.response?.data?.error || 'Could not update product status.' });
    }
  };

  const handleToggleFeatured = async (product: any) => {
    try {
      const updatedFeatured = !product.featured;
      await api.post(`/products/toggle/${product._id}`);
      mutateProducts();
      setMessage({ type: 'success', text: `Product ${updatedFeatured ? 'marked as featured' : 'removed from featured'}.` });
    } catch (error) {
      console.error("Error toggling featured", error);
      setMessage({ type: 'error', text: 'Could not update. Please try again.' });
    }
  };

  const handleDelete = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.delete(`/products/${productId}`);
      mutateProducts();
      setMessage({ type: 'success', text: 'Product deleted.' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Could not delete. Please try again.' });
    }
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

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map(tab => {
          const count = tab.id === 'all'
            ? products.length
            : products.filter((p: any) => getEffectiveStatus(p) === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedStatus(tab.id)}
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
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-primary uppercase tracking-widest block">Category</label>
            <select
              className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs uppercase font-bold tracking-widest"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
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
                <th className="py-5 px-6 text-center">Featured</th>
                <th className="py-5 px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((product: any) => {
                const status = getEffectiveStatus(product);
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
                  <td colSpan={5} className="py-16 text-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
