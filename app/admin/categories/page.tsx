"use client"

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Edit2, Image as ImageIcon, Upload, X } from 'lucide-react';
import Image from 'next/image';
import api from '@/lib/api';
import { uploadToCloudinary } from '@/lib/utils/cloudinary';
import useSWR from 'swr';
import {
  CORE_CATEGORIES,
  categoryDivisionFromCoreCategory,
  isDisallowedOtherLabel,
  NON_AUTOMATION_CATEGORY_SLUGS,
  normalizeCoreCategory,
} from '@/lib/catalog/taxonomy';

const fetcher = (url: string) => api.get(url, { bypassCache: true }).then(res => res.data);

export default function AdminCategoryPage() {
  const { data: categoriesData, error, mutate } = useSWR('/categories', fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 10000,
  });
  const categories = useMemo(() => (Array.isArray(categoriesData) ? categoriesData : []), [categoriesData]);
  
  const [name, setName] = useState('');
  const [coreCategory, setCoreCategory] = useState<string>(CORE_CATEGORIES[0]);
  const [division, setDivision] = useState<string>(categoryDivisionFromCoreCategory(CORE_CATEGORIES[0]));
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [description, setDescription] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [h1Heading, setH1Heading] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');

  const [isUploading, setIsUploading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState('');

  const isLoading = !error && categoriesData === undefined;

  const revokePreview = (previewUrl: string) => {
    if (previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      revokePreview(imagePreview);
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setImage('');
    }
    e.target.value = '';
  };

  const clearSelectedImage = () => {
    revokePreview(imagePreview);
    setImageFile(null);
    setImagePreview('');
    setImage('');
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      revokePreview(editImagePreview);
      setEditImageFile(file);
      setEditImagePreview(URL.createObjectURL(file));
    }
    e.target.value = '';
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isDisallowedOtherLabel(name.trim())) {
      setMessage({
        type: 'error',
        text: 'Catch-all "Other" or "General" categories are not permitted. Choose Marine Automation, Industrial Automation, or Marine & Industrial Automation.',
      });
      return;
    }

    setIsUploading(true);
    setMessage({ type: '', text: '' });
    try {
      let imageUrl = image.trim() || '/categories/plc-systems.webp';
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile, 'categories');
      }

      const { data: created } = await api.post('/categories', {
        name: name.trim(),
        coreCategory,
        division,
        image: imageUrl,
        description: description.trim(),
        ...(metaTitle.trim() ? { metaTitle: metaTitle.trim() } : {}),
        ...(metaDescription.trim() ? { metaDescription: metaDescription.trim() } : {}),
        ...(h1Heading.trim() ? { h1Heading: h1Heading.trim() } : {}),
        ...(keywordsText.trim() ? { keywords: keywordsText } : {}),
      });
      mutate(created ? [...categories, created] : undefined, { revalidate: !created });
      setName('');
      clearSelectedImage();
      setDescription('');
      setMetaTitle('');
      setMetaDescription('');
      setH1Heading('');
      setKeywordsText('');
      setMessage({ type: 'success', text: 'Category added successfully.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.error || error.message || 'Could not add category.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartEdit = (cat: any) => {
    revokePreview(editImagePreview);
    setEditingId(cat._id);
    const normalizedCore =
      normalizeCoreCategory(cat.coreCategory) ||
      normalizeCoreCategory(cat.division) ||
      'Industrial Automation';
    setEditData({
      name: cat.name,
      coreCategory: normalizedCore,
      division: categoryDivisionFromCoreCategory(normalizedCore),
      image: cat.image || '',
      description: cat.description || '',
      metaTitle: cat.metaTitle || '',
      metaDescription: cat.metaDescription || '',
      h1Heading: cat.h1Heading || '',
      keywords: Array.isArray(cat.keywords) ? cat.keywords.join(', ') : '',
    });
    setEditImageFile(null);
    setEditImagePreview('');
  };

  const handleCancelEdit = () => {
    revokePreview(editImagePreview);
    setEditingId(null);
    setEditData({});
    setEditImageFile(null);
    setEditImagePreview('');
  };

  const handleUpdateCategory = async (id: string) => {
    if (!editData.name?.trim()) return;
    setIsUpdating(true);
    setMessage({ type: '', text: '' });
    const previous = categories;
    try {
      let imageUrl = typeof editData.image === 'string' ? editData.image.trim() : '';
      if (editImageFile) {
        imageUrl = await uploadToCloudinary(editImageFile, 'categories');
      }

      const payload = { ...editData, image: imageUrl };
      mutate(
        previous.map((c: any) => (c._id === id ? { ...c, ...payload } : c)),
        { revalidate: false }
      );
      handleCancelEdit();
      setMessage({ type: 'success', text: 'Category updated successfully.' });

      const { data: updated } = await api.put(`/categories/${id}`, payload);
      if (updated) {
        mutate(
          previous.map((c: any) => (c._id === id ? updated : c)),
          { revalidate: false }
        );
      }
    } catch (error: any) {
      mutate(previous, { revalidate: false });
      setMessage({ type: 'error', text: error.response?.data?.error || error.message || 'Could not update category.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category? Associated products may be affected.')) return;
    const previous = categories;
    mutate(previous.filter((c: any) => c._id !== id), { revalidate: false });
    setMessage({ type: 'success', text: 'Category deleted.' });
    try {
      await api.delete(`/categories/${id}`);
    } catch (error) {
      mutate(previous, { revalidate: false });
      setMessage({ type: 'error', text: 'Could not delete category.' });
    }
  };

  const filteredCategories = useMemo(
    () => (selectedFilter === 'All' ? categories : categories.filter((c: any) => c.coreCategory === selectedFilter)),
    [categories, selectedFilter]
  );

  if (isLoading) return <div className="text-xs font-bold uppercase tracking-widest animate-pulse p-8">Loading Categories...</div>;

  return (
    <div className="max-w-5xl space-y-10">
      <div className="border-b border-border pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary uppercase tracking-tight">Categories &amp; Subcategories</h1>
          <p className="text-xs font-bold text-accent uppercase tracking-widest mt-1">Organize Industrial &amp; Marine Automation Taxonomy</p>
        </div>
        <div className="text-xs font-mono font-bold bg-[#F4F7FA] border border-[#CBD5E1] text-[#0B153B] px-3 py-1.5 rounded-full">
          Total: {categories.length} Categories
        </div>
      </div>

      {message.text && (
        <div className={`p-4 text-xs font-bold uppercase tracking-wider border-l-4 rounded-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-500' : 'bg-red-50 text-red-700 border-red-500'}`}>
          {message.text}
        </div>
      )}

      {/* Add New Category Panel */}
      <div className="bg-white p-6 sm:p-8 border border-border rounded-2xl shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wider text-primary mb-6 flex items-center gap-2">
          <Plus className="w-4 h-4 text-accent" />
          <span>Add New Subcategory</span>
        </h2>
        
        <form onSubmit={handleAddCategory} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Core Category */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary mb-1.5">
                Core Category *
              </label>
              <select
                value={coreCategory}
                onChange={(e) => {
                  const nextCore = e.target.value;
                  setCoreCategory(nextCore);
                  const normalized = normalizeCoreCategory(nextCore) || 'Industrial Automation';
                  setDivision(categoryDivisionFromCoreCategory(normalized));
                }}
                className="w-full px-3.5 py-2.5 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold rounded-lg"
              >
                {CORE_CATEGORIES.map(cc => (
                  <option key={cc} value={cc}>{cc}</option>
                ))}
              </select>
            </div>

            {/* Subcategory Name */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary mb-1.5">
                Subcategory Name *
              </label>
              <input 
                type="text" 
                placeholder="e.g. PLC Systems &amp; Modules" 
                className="w-full px-3.5 py-2.5 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-semibold rounded-lg"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Division */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary mb-1.5">
                Division
              </label>
              <select
                value={division}
                onChange={(e) => {
                  const nextDiv = e.target.value;
                  setDivision(nextDiv);
                  const matchedCore = normalizeCoreCategory(nextDiv);
                  if (matchedCore) setCoreCategory(matchedCore);
                }}
                className="w-full px-3.5 py-2.5 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold rounded-lg"
              >
                <option value="marine">Marine Automation</option>
                <option value="industrial">Industrial Automation</option>
                <option value="both">Marine &amp; Industrial Automation (Fits Both)</option>
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {/* Category Image Upload + Optional Path */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary">
                Category Image
              </label>
              {imagePreview || image.trim() ? (
                <div className="flex items-center justify-between gap-3 p-2.5 bg-[#FAF8F5] border border-border rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded bg-white border border-border flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={imagePreview || image}
                        alt="Category preview"
                        className="w-full h-full object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-primary truncate">
                        {imageFile ? imageFile.name : image}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {imageFile ? 'Ready to upload' : 'Image path / URL'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-white border border-border hover:border-accent text-primary rounded-md cursor-pointer transition-colors">
                      Change
                      <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                      title="Remove image"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2.5 w-full px-4 py-3 border-2 border-dashed border-border hover:border-accent bg-muted/10 rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-accent" />
                  <span className="text-xs font-bold text-primary">Upload Category Image</span>
                  <span className="text-[10px] text-muted-foreground">(PNG, JPG, WEBP)</span>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
              <input
                type="text"
                placeholder="Or enter image path / URL (e.g. /categories/hmi.png)"
                className="w-full px-3.5 py-2 bg-muted/20 border border-border focus:border-accent outline-none text-[11px] font-mono rounded-lg"
                value={image}
                onChange={(e) => {
                  if (imageFile) {
                    revokePreview(imagePreview);
                    setImageFile(null);
                    setImagePreview('');
                  }
                  setImage(e.target.value);
                }}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary mb-2">
                Description (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Short description of equipment in this subcategory..." 
                className="w-full px-3.5 py-2.5 bg-muted/20 border border-border focus:border-accent outline-none text-xs rounded-lg resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/60">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary mb-1.5">
                SEO Meta Title (Optional, &lt;68 chars)
              </label>
              <input
                type="text"
                placeholder="e.g. Obsolete & Surplus PLC Systems | Siemens, Modicon"
                className="w-full px-3.5 py-2 bg-muted/20 border border-border focus:border-accent outline-none text-xs rounded-lg"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary mb-1.5">
                H1 Page Heading (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. PLC Systems, CPU Processors & Automation Racks"
                className="w-full px-3.5 py-2 bg-muted/20 border border-border focus:border-accent outline-none text-xs rounded-lg"
                value={h1Heading}
                onChange={(e) => setH1Heading(e.target.value)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-primary">
                  SEO Meta Description (130-160 chars)
                </label>
                <span className="text-[10px] font-mono text-muted-foreground">{metaDescription.length} chars</span>
              </div>
              <textarea
                rows={2}
                placeholder="Competitor-style commercial summary mentioning brands, 29-day warranty & dispatch..."
                className="w-full px-3.5 py-2 bg-muted/20 border border-border focus:border-accent outline-none text-xs rounded-lg resize-none"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-primary mb-1.5">
                Target SEO Keywords (Comma-Separated)
              </label>
              <textarea
                rows={2}
                placeholder="obsolete PLC supplier, Siemens S7-300 CPU, surplus marine automation..."
                className="w-full px-3.5 py-2 bg-muted/20 border border-border focus:border-accent outline-none text-xs rounded-lg resize-none"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-2 text-right">
            <button 
              type="submit" 
              disabled={isUploading}
              className="px-6 py-2.5 bg-primary hover:bg-accent disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUploading ? 'Uploading & Saving...' : 'Save Subcategory'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Filter Tabs by Core Category */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSelectedFilter('All')}
          className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
            selectedFilter === 'All'
              ? 'bg-primary text-white shadow-xs'
              : 'bg-white border border-border text-muted-foreground hover:text-primary'
          }`}
        >
          All ({categories.length})
        </button>
        {CORE_CATEGORIES.map(cc => {
          const count = categories.filter((c: any) => c.coreCategory === cc).length;
          return (
            <button
              key={cc}
              onClick={() => setSelectedFilter(cc)}
              className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
                selectedFilter === cc
                  ? 'bg-accent text-white shadow-xs'
                  : 'bg-white border border-border text-muted-foreground hover:text-primary'
              }`}
            >
              {cc} ({count})
            </button>
          );
        })}
      </div>

      {/* Category Table */}
      <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0B153B] text-white text-[10px] font-bold uppercase tracking-wider">
              <th className="py-4 px-6">Image</th>
              <th className="py-4 px-6">Subcategory Name</th>
              <th className="py-4 px-6">Core Sector</th>
              <th className="py-4 px-6">Slug</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredCategories.map((cat: any) => (
              <tr key={cat._id} className="hover:bg-muted/20 transition-colors">
                
                {/* Image */}
                <td className="py-3 px-6 w-28">
                  {editingId === cat._id ? (
                    <div className="space-y-1.5">
                      <div className="w-12 h-12 relative rounded-lg bg-[#FAF8F5] border border-border overflow-hidden flex items-center justify-center">
                        {editImagePreview || editData.image ? (
                          <img
                            src={editImagePreview || editData.image}
                            alt={editData.name || cat.name}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-muted-foreground/40" />
                        )}
                      </div>
                      <label className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-white border border-border hover:border-accent text-primary rounded cursor-pointer transition-colors">
                        <Upload className="w-3 h-3 text-accent" />
                        <span>Upload</span>
                        <input type="file" accept="image/*" onChange={handleEditImageChange} className="hidden" />
                      </label>
                    </div>
                  ) : (
                    <div className="w-12 h-12 relative rounded-lg bg-[#FAF8F5] border border-border overflow-hidden flex items-center justify-center">
                      {cat.image ? (
                        cat.image.startsWith('/') || cat.image.startsWith('https://res.cloudinary.com/') ? (
                          <Image 
                            src={cat.image} 
                            alt={cat.name} 
                            fill 
                            className="object-contain p-1"
                            onError={(e: any) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-full h-full object-contain p-1"
                            onError={(e: any) => { e.target.style.display = 'none'; }}
                          />
                        )
                      ) : (
                        <ImageIcon className="w-5 h-5 text-muted-foreground/40" />
                      )}
                    </div>
                  )}
                </td>

                {/* Name & SEO */}
                <td className="py-3 px-6">
                  {editingId === cat._id ? (
                    <div className="space-y-2 max-w-md">
                      <input 
                        type="text"
                        placeholder="Category Name"
                        className="px-3 py-1.5 border border-accent bg-blue-50/50 outline-none text-xs font-bold rounded-md w-full"
                        value={editData.name || ''}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      />
                      <textarea
                        rows={2}
                        placeholder="Category Description"
                        className="px-3 py-1.5 border border-border bg-white outline-none text-[11px] rounded-md w-full resize-none"
                        value={editData.description || ''}
                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      />
                      <input
                        type="text"
                        placeholder="SEO Meta Title"
                        className="px-3 py-1 border border-border bg-white outline-none text-[11px] rounded-md w-full"
                        value={editData.metaTitle || ''}
                        onChange={(e) => setEditData({ ...editData, metaTitle: e.target.value })}
                      />
                      <input
                        type="text"
                        placeholder="H1 Heading"
                        className="px-3 py-1 border border-border bg-white outline-none text-[11px] rounded-md w-full"
                        value={editData.h1Heading || ''}
                        onChange={(e) => setEditData({ ...editData, h1Heading: e.target.value })}
                      />
                      <div>
                        <div className="flex justify-between text-[9px] text-muted-foreground font-mono mb-0.5">
                          <span>Meta Description (130-160)</span>
                          <span>{(editData.metaDescription || '').length} chars</span>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="SEO Meta Description"
                          className="px-3 py-1 border border-border bg-white outline-none text-[11px] rounded-md w-full resize-none"
                          value={editData.metaDescription || ''}
                          onChange={(e) => setEditData({ ...editData, metaDescription: e.target.value })}
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Keywords (comma separated)"
                        className="px-3 py-1 border border-border bg-white outline-none text-[11px] rounded-md w-full"
                        value={editData.keywords || ''}
                        onChange={(e) => setEditData({ ...editData, keywords: e.target.value })}
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="text-xs font-bold text-primary flex items-center gap-2 flex-wrap">
                        <span>{cat.name}</span>
                        {cat.metaDescription && Array.isArray(cat.keywords) && cat.keywords.length > 0 && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                            SEO · {cat.keywords.length} KW
                          </span>
                        )}
                        {NON_AUTOMATION_CATEGORY_SLUGS.has(String(cat.slug || '').toLowerCase()) && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 rounded">
                            Non-Automation Legacy
                          </span>
                        )}
                      </div>
                      {(cat.metaDescription || cat.description) && (
                        <div className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">
                          {cat.metaDescription || cat.description}
                        </div>
                      )}
                    </div>
                  )}
                </td>

                {/* Core Sector */}
                <td className="py-3 px-6">
                  {editingId === cat._id ? (
                    <select
                      className="px-2 py-1 border border-accent text-xs font-bold rounded-md"
                      value={editData.coreCategory || 'Industrial Automation'}
                      onChange={(e) => {
                        const nextCore = normalizeCoreCategory(e.target.value) || 'Industrial Automation';
                        setEditData({
                          ...editData,
                          coreCategory: nextCore,
                          division: categoryDivisionFromCoreCategory(nextCore),
                        });
                      }}
                    >
                      {CORE_CATEGORIES.map(cc => (
                        <option key={cc} value={cc}>{cc}</option>
                      ))}
                    </select>
                  ) : (
                    <span className={`inline-block px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full ${
                      cat.coreCategory === 'Marine & Industrial Automation'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : cat.coreCategory === 'Marine Automation'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : 'bg-blue-50 text-blue-800 border border-blue-200'
                    }`}>
                      {cat.coreCategory || 'Industrial Automation'}
                    </span>
                  )}
                </td>

                {/* Slug */}
                <td className="py-3 px-6">
                  <span className="font-mono text-[10px] text-muted-foreground bg-muted/30 px-2 py-0.5 rounded-sm">
                    {cat.slug || cat._id}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-3 px-6 text-right">
                  <div className="flex justify-end items-center gap-1">
                    {editingId === cat._id ? (
                      <>
                        <button 
                          onClick={() => handleUpdateCategory(cat._id)} 
                          disabled={isUpdating}
                          className="px-2.5 py-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded text-[10px] font-bold uppercase"
                        >
                          {isUpdating ? 'Saving...' : 'Save'}
                        </button>
                        <button 
                          onClick={handleCancelEdit} 
                          disabled={isUpdating}
                          className="px-2.5 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-[10px] font-bold uppercase"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          onClick={() => handleStartEdit(cat)} 
                          className="text-primary hover:text-accent p-1.5 rounded hover:bg-muted/40 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(cat._id)} 
                          className="text-red-500 hover:text-red-700 p-1.5 rounded hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>

              </tr>
            ))}
            {filteredCategories.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-xs font-bold text-muted-foreground uppercase opacity-60">
                  No categories found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
