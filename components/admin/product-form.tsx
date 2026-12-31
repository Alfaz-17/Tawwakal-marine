"use client"

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Save,
  Upload,
  X,
  ChevronLeft,
  Plus,
  Loader2,
  Crop,
  Eraser,
} from 'lucide-react';
import { uploadToCloudinary } from '@/lib/utils/cloudinary';
import { addWatermark } from '@/lib/utils/watermark';
import { removeBackgroundClient } from '@/lib/background-removal-client';
import api from '@/lib/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CropModal from '@/components/common/CropModal';
import { MarineLoader } from '@/components/common/marine-loader';
import { PRODUCT_PLACEHOLDER_IMAGE, normalizeProductImageSrc, resolveProductImage } from '@/lib/product-image';
import { SeoGeneratorSection } from '@/components/admin/seo-generator-section';
import { buildDefaultProductImageAlts, DEFAULT_PRODUCT_WARRANTY, resolveProductWarranty } from '@/lib/seo/product-seo';
import { ProductFormGuide } from '@/components/admin/product-form-guide';

type AdminProductFormProps = {
  mode: 'create' | 'edit';
  productId?: string;
};

type ProductFormState = {
  title: string;
  slug: string;
  partNumber: string;
  modelNumber: string;
  coreCategory: string;
  category: string;
  brandName: string;
  condition: string;
  division: string;
  availability: string;
  status: string;
  datasheetUrl: string;
  verificationSource: string;
  imageRightsConfirmed: boolean;
  testingStatus: string;
  warranty: string;
  originLocation: string;
  sku: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  altPartNumbers: string[];
  summary: string;
  faq: any[];
  imageAlts: string[];
  seoApproved: boolean;
  seoGeneratedAt: string;
  seoPromptVersion: string;
  description: string;
  keywords: string[];
  specifications: Record<string, any>;
  featured: boolean;
};

function createEmptyFormData(): ProductFormState {
  return {
    title: '',
    slug: '',
    partNumber: '',
    modelNumber: '',
    coreCategory: '',
    category: '',
    brandName: '',
    condition: 'new-unused',
    division: 'both',
    availability: 'on-demand',
    status: 'published',
    datasheetUrl: '',
    verificationSource: '',
    imageRightsConfirmed: false,
    testingStatus: '',
    warranty: DEFAULT_PRODUCT_WARRANTY,
    originLocation: 'Bhavnagar, Gujarat, India',
    sku: '',
    metaTitle: '',
    metaDescription: '',
    focusKeyword: '',
    secondaryKeywords: [],
    altPartNumbers: [],
    summary: '',
    faq: [],
    imageAlts: [],
    seoApproved: false,
    seoGeneratedAt: '',
    seoPromptVersion: 'v3',
    description: '',
    keywords: [],
    specifications: {},
    featured: false,
  };
}

export function AdminProductForm({ mode, productId }: AdminProductFormProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const [formData, setFormData] = useState<ProductFormState>(createEmptyFormData);
  const [initialSlug, setInitialSlug] = useState('');
  const [selectedCoreFilter, setSelectedCoreFilter] = useState('All');

  const [existingImage, setExistingImage] = useState('');
  const [existingImages, setExistingImages] = useState<string[]>([]);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imagesFile, setImagesFile] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [isInitialLoading, setIsInitialLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [categories, setCategories] = useState<any[]>([]);
  const [globalSettings, setGlobalSettings] = useState({
    autoBackgroundRemoval: false,
    applyWatermark: true,
    watermarkText: 'Tawwakal Automation',
  });
  const [isWatermarkEnabled, setIsWatermarkEnabled] = useState(true);

  const [cropTarget, setCropTarget] = useState<{
    type: 'main' | 'gallery-existing' | 'gallery-new';
    index?: number;
    url: string;
  } | null>(null);
  const [cropQueue, setCropQueue] = useState<string[]>([]);

  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [bgProcessingIndex, setBgProcessingIndex] = useState<{
    type: 'main' | 'gallery-existing' | 'gallery-new';
    index?: number;
  } | null>(null);
  const [bgStatus, setBgStatus] = useState('');

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      try {
        const [catRes, settingsData, prodRes] = await Promise.all([
          api.get('/categories'),
          fetch('/api/settings').then((r) => (r.ok ? r.json() : null)),
          isEdit && productId
            ? api.get(`/products/${productId}`, { bypassCache: true })
            : Promise.resolve(null),
        ]);

        if (!active) return;

        if (Array.isArray(catRes?.data)) {
          setCategories(catRes.data);
        }
        if (settingsData) {
          setGlobalSettings(settingsData);
          setIsWatermarkEnabled(Boolean(settingsData.applyWatermark));
        }

        if (isEdit && prodRes?.data) {
          const prod = prodRes.data;
          const resolvedCore = prod.coreCategory || prod.category?.coreCategory || '';
          setInitialSlug(String(prod.slug || '').trim());
          setFormData({
            title: prod.title || '',
            slug: prod.slug || '',
            description: prod.description || '',
            partNumber: prod.partNumber || '',
            modelNumber: prod.modelNumber || '',
            sku: prod.sku || '',
            brandName: prod.brandName || prod.brand?.name || '',
            coreCategory: resolvedCore,
            category: prod.category?._id || prod.category || '',
            condition: prod.condition || 'used-tested',
            division: prod.division || 'both',
            availability: prod.availability || 'on-demand',
            status: prod.status || 'published',
            datasheetUrl: prod.datasheetUrl || '',
            verificationSource: prod.verificationSource || '',
            imageRightsConfirmed: Boolean(prod.imageRightsConfirmed),
            metaTitle: prod.metaTitle || '',
            metaDescription: prod.metaDescription || '',
            focusKeyword: prod.focusKeyword || '',
            secondaryKeywords: Array.isArray(prod.secondaryKeywords) ? prod.secondaryKeywords : [],
            altPartNumbers:
              Array.isArray(prod.alternatePartNumbers) && prod.alternatePartNumbers.length
                ? prod.alternatePartNumbers
                : Array.isArray(prod.altPartNumbers)
                  ? prod.altPartNumbers
                  : [],
            summary: prod.summary || '',
            faq: Array.isArray(prod.faq) ? prod.faq : [],
            imageAlts: Array.isArray(prod.imageAlts) ? prod.imageAlts : [],
            seoApproved: Boolean(prod.seoApproved),
            seoGeneratedAt: prod.seoGeneratedAt || '',
            seoPromptVersion: prod.seoPromptVersion || 'v3',
            testingStatus: prod.testingStatus || '',
            warranty:
              prod.condition === 'new-unused' && prod.warranty === '12 Months Technical Warranty'
                ? DEFAULT_PRODUCT_WARRANTY
                : resolveProductWarranty(prod.warranty),
            originLocation: prod.originLocation || 'Bhavnagar, Gujarat, India',
            keywords: Array.isArray(prod.keywords) ? prod.keywords : [],
            specifications: prod.specifications || {},
            featured: Boolean(prod.featured),
          });
          if (resolvedCore) {
            setSelectedCoreFilter(resolvedCore);
          }
          setExistingImage(normalizeProductImageSrc(prod.image) || '');
          setExistingImages(
            Array.isArray(prod.images)
              ? prod.images.map((src: string) => normalizeProductImageSrc(src)).filter(Boolean) as string[]
              : []
          );
        }
      } catch (error) {
        console.error('Error loading product form data:', error);
        if (active && isEdit) {
          setMessage({ type: 'error', text: 'Failed to load product data.' });
        }
      } finally {
        if (active) setIsInitialLoading(false);
      }
    };

    fetchInitial();
    return () => {
      active = false;
    };
  }, [isEdit, productId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    if (name === 'category') {
      const selectedCat = categories.find((c) => c._id === value);
      setFormData((prev) => ({
        ...prev,
        category: value,
        coreCategory: selectedCat?.coreCategory || prev.coreCategory,
      }));
    } else if (name === 'condition') {
      setFormData((prev) => ({
        ...prev,
        condition: value,
        ...(value === 'new-unused'
          ? {
              testingStatus: prev.testingStatus.includes('100% Bench') ? '' : prev.testingStatus,
              warranty:
                prev.warranty.includes('12 Months Technical Warranty') || !prev.warranty.trim()
                  ? DEFAULT_PRODUCT_WARRANTY
                  : prev.warranty,
            }
          : {}),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setCropTarget({ type: 'main', url: objectUrl });
    }
    e.target.value = '';
  };

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const urls = files.map((file) => URL.createObjectURL(file));
    const [first, ...rest] = urls;
    if (!cropTarget) {
      setCropTarget({ type: 'gallery-new', url: first });
      setCropQueue((prev) => [...prev, ...rest]);
    } else {
      setCropQueue((prev) => [...prev, ...urls]);
    }
    e.target.value = '';
  };

  const advanceCropQueue = () => {
    if (cropQueue.length > 0) {
      const [nextUrl, ...remaining] = cropQueue;
      setCropQueue(remaining);
      setCropTarget({ type: 'gallery-new', url: nextUrl });
    } else {
      setCropTarget(null);
    }
  };

  const onCropComplete = async (croppedFile: File) => {
    if (!cropTarget) return;
    const { type: targetType, index: targetIndex } = cropTarget;

    if (targetType === 'main') {
      setImageFile(croppedFile);
      setImagePreview(URL.createObjectURL(croppedFile));
      setExistingImage('');
    } else if (targetType === 'gallery-existing' && targetIndex !== undefined) {
      setExistingImages((prev) => prev.filter((_, i) => i !== targetIndex));
      setImagesFile((prev) => [...prev, croppedFile]);
      setImagePreviews((prev) => [...prev, URL.createObjectURL(croppedFile)]);
    } else if (targetIndex !== undefined) {
      setImagesFile((prev) => prev.map((f, i) => (i === targetIndex ? croppedFile : f)));
      setImagePreviews((prev) =>
        prev.map((p, i) => (i === targetIndex ? URL.createObjectURL(croppedFile) : p))
      );
    } else {
      setImagesFile((prev) => [...prev, croppedFile]);
      setImagePreviews((prev) => [...prev, URL.createObjectURL(croppedFile)]);
    }
    advanceCropQueue();
  };

  const handleRemoveBackground = async (
    type: 'main' | 'gallery-existing' | 'gallery-new' = 'main',
    index?: number
  ) => {
    let sourceImage: File | Blob | null = null;

    if (type === 'main') {
      if (imageFile) {
        sourceImage = imageFile;
      } else if (existingImage) {
        try {
          setBgStatus('Fetching...');
          const response = await fetch(existingImage);
          sourceImage = await response.blob();
        } catch (error) {
          console.error('Error fetching main image:', error);
          setMessage({ type: 'error', text: 'Could not fetch image for processing.' });
          return;
        }
      }
    } else if (type === 'gallery-existing' && index !== undefined) {
      try {
        setBgStatus('Fetching...');
        const response = await fetch(existingImages[index]);
        sourceImage = await response.blob();
      } catch (error) {
        console.error('Error fetching existing gallery image:', error);
        setMessage({ type: 'error', text: 'Could not fetch gallery image.' });
        return;
      }
    } else if (type === 'gallery-new' && index !== undefined) {
      sourceImage = imagesFile[index] || null;
    }

    if (!sourceImage) return;

    setIsRemovingBg(true);
    setBgProcessingIndex({ type, index });
    setBgStatus('Initializing AI...');

    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      setBgStatus('Removing background...');

      const processedBlob = await removeBackgroundClient(sourceImage);
      const processedFile = new File(
        [processedBlob],
        `processed-${type}${index !== undefined ? `-${index}` : ''}.png`,
        { type: 'image/png' }
      );

      if (type === 'main') {
        setImageFile(processedFile);
        setImagePreview(URL.createObjectURL(processedFile));
        setExistingImage('');
      } else if (type === 'gallery-existing' && index !== undefined) {
        setExistingImages((prev) => prev.filter((_, i) => i !== index));
        setImagesFile((prev) => [...prev, processedFile]);
        setImagePreviews((prev) => [...prev, URL.createObjectURL(processedFile)]);
      } else if (index !== undefined) {
        setImagesFile((prev) => prev.map((f, i) => (i === index ? processedFile : f)));
        setImagePreviews((prev) =>
          prev.map((p, i) => (i === index ? URL.createObjectURL(processedFile) : p))
        );
      }

      setBgStatus('Complete!');
      setTimeout(() => {
        setBgStatus('');
        setBgProcessingIndex(null);
      }, 2000);
    } catch (error: any) {
      console.error('Background removal error:', error);
      if (error.message === 'MOBILE_MEMORY_ERROR') {
        setMessage({ type: 'error', text: 'Image too large for your device memory.' });
      } else {
        setMessage({ type: 'error', text: 'Background removal failed.' });
      }
      setBgProcessingIndex(null);
    } finally {
      setIsRemovingBg(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      if (!formData.title.trim()) {
        setIsSaving(false);
        setMessage({ type: 'error', text: 'Product Name is required.' });
        return;
      }

      if (!formData.category) {
        setIsSaving(false);
        setMessage({ type: 'error', text: 'Category selection is required.' });
        return;
      }

      setIsUploading(true);

      const uploadSingle = async (file: File) => {
        const fileToUpload = isWatermarkEnabled
          ? await addWatermark(file, globalSettings.watermarkText)
          : file;
        return uploadToCloudinary(fileToUpload);
      };

      const [uploadedMainUrl, uploadedSecondaryUrls] = await Promise.all([
        imageFile ? uploadSingle(imageFile) : Promise.resolve(existingImage),
        imagesFile.length > 0
          ? Promise.all(imagesFile.map(uploadSingle))
          : Promise.resolve<string[]>([]),
      ]);

      const mainImageUrl = uploadedMainUrl;
      const secondaryImageUrls: string[] = [...existingImages, ...uploadedSecondaryUrls];

      setIsUploading(false);

      const payload: Record<string, any> = {
        ...formData,
        title: formData.title.trim(),
        category: formData.category,
        image: mainImageUrl,
        images: secondaryImageUrls,
        imageAlts:
          formData.imageAlts.length >= (mainImageUrl ? 1 : 0) + secondaryImageUrls.length
            ? formData.imageAlts
            : buildDefaultProductImageAlts(
                formData,
                (mainImageUrl ? 1 : 0) + secondaryImageUrls.length
              ),
      };

      if (isEdit && initialSlug) {
        delete payload.slug;
      } else if (formData.slug.trim()) {
        payload.slug = formData.slug.trim();
      } else {
        delete payload.slug;
      }

      if (isEdit && productId) {
        await api.put(`/products/${productId}`, payload);
      } else {
        await api.post('/products', payload);
      }

      router.push('/admin/products');
    } catch (error: any) {
      console.error(`Error ${isEdit ? 'updating' : 'creating'} product:`, error);
      const errorDetail =
        error.response?.data?.error || error.response?.data?.message || error.message;
      setMessage({
        type: 'error',
        text: `${isEdit ? 'Update' : 'Creation'} failed: ${errorDetail}`,
      });
    } finally {
      setIsSaving(false);
      setIsUploading(false);
    }
  };

  if (isInitialLoading) return <MarineLoader />;

  const activeMainPreview = imagePreview || existingImage;
  const hasAnyPhoto = Boolean(
    activeMainPreview || imageFile || existingImages.length || imagesFile.length
  );

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="flex items-center justify-between border-b border-border pb-8">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-[10px] font-bold text-muted-foreground hover:text-accent uppercase tracking-widest"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Products
        </Link>
        <h1 className="text-3xl font-bold text-primary uppercase tracking-tighter">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>

      {message.text && (
        <div
          className={`p-4 text-xs font-bold uppercase tracking-widest border-l-4 ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border-green-500'
              : message.type === 'info'
                ? 'bg-blue-50 text-blue-700 border-blue-500'
                : 'bg-red-50 text-red-700 border-red-500'
          }`}
        >
          {message.text}
        </div>
      )}

      <ProductFormGuide
        title={formData.title}
        category={formData.category}
        hasPhoto={hasAnyPhoto}
        status={formData.status}
        seoApproved={formData.seoApproved}
      />

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* Top Section: Image Upload - Full Width */}
        <div className="space-y-12">
          <div className="bg-white p-10 border border-border space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4 mb-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
                Main Image
              </h2>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Watermark
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsWatermarkEnabled(!isWatermarkEnabled)}
                    className={`w-10 h-5 rounded-full p-1 transition-colors ${
                      isWatermarkEnabled ? 'bg-accent' : 'bg-gray-200'
                    }`}
                  >
                    <motion.div
                      animate={{ x: isWatermarkEnabled ? 20 : 0 }}
                      className="w-3 h-3 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {activeMainPreview ? (
                <div className="relative border border-border overflow-hidden bg-muted/5 flex items-center justify-center min-h-[300px] group">
                  <img
                    src={imagePreview ? imagePreview : resolveProductImage(existingImage)}
                    alt="Preview"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PRODUCT_PLACEHOLDER_IMAGE;
                    }}
                    className="max-w-full max-h-[600px] w-auto h-auto object-contain"
                  />

                  <div className="absolute top-4 right-4 flex flex-col gap-3 z-10">
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview('');
                        setExistingImage('');
                      }}
                      className="bg-red-600 p-2 text-white rounded-full shadow-xl hover:bg-red-700 transition-all active:scale-95"
                      title="Remove Image"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <div className="bg-white/90 backdrop-blur-md p-1.5 rounded-2xl border border-border shadow-2xl flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          activeMainPreview &&
                          setCropTarget({ type: 'main', url: activeMainPreview })
                        }
                        className="bg-accent p-2 text-white rounded-xl hover:bg-accent/90 transition-colors active:scale-95"
                        title="Crop Image"
                      >
                        <Crop className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isRemovingBg}
                        onClick={() => handleRemoveBackground('main')}
                        className="bg-indigo-600 p-2 text-white rounded-xl disabled:opacity-50 hover:bg-indigo-700 transition-colors active:scale-95"
                        title="Remove Background"
                      >
                        <Eraser className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isRemovingBg && bgProcessingIndex?.type === 'main' && (
                    <div className="absolute inset-0 bg-primary/20 backdrop-blur-[2px] flex items-center justify-center flex-col gap-3 z-20">
                      <div className="flex items-center gap-2 px-6 py-3 bg-white border border-border shadow-2xl rounded-sm">
                        <Loader2 className="w-4 h-4 animate-spin text-accent" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                          {bgStatus}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <label className="block w-full border-2 border-dashed border-border py-12 text-center cursor-pointer bg-muted/10 hover:border-accent transition-colors">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-4" />
                  <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                    Upload Main Product Image
                  </span>
                  <p className="text-[8px] text-muted-foreground mt-2 uppercase tracking-tighter">
                    Optional — placeholder displays automatically if omitted
                  </p>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <div className="bg-white p-10 border border-border">
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary border-b border-border pb-4 mb-6">
              Gallery Images
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
              {existingImages.map((src, idx) => (
                <div
                  key={`exist-${idx}`}
                  className="relative aspect-square border border-border bg-muted/5 flex items-center justify-center overflow-hidden group"
                >
                  <img
                    src={resolveProductImage(src)}
                    alt="Existing gallery item"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PRODUCT_PLACEHOLDER_IMAGE;
                    }}
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setExistingImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-2 right-2 bg-red-600 p-1.5 text-white rounded-full hover:bg-red-700 shadow-md transition-transform active:scale-95 z-10"
                    title="Remove Image"
                  >
                    <X className="w-3 h-3" />
                  </button>

                  <div className="absolute bottom-2 right-2 flex gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={() =>
                        setCropTarget({ type: 'gallery-existing', index: idx, url: src })
                      }
                      className="bg-accent p-1.5 text-white rounded-full shadow-lg transition-transform active:scale-95 hover:bg-accent/90"
                      title="Crop Image"
                    >
                      <Crop className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={isRemovingBg}
                      onClick={() => handleRemoveBackground('gallery-existing', idx)}
                      className="bg-indigo-600 p-1.5 text-white rounded-full shadow-lg disabled:opacity-50 transition-transform active:scale-95 hover:bg-indigo-700"
                      title="Remove Background"
                    >
                      <Eraser className="w-3 h-3" />
                    </button>
                  </div>

                  {isRemovingBg &&
                    bgProcessingIndex?.type === 'gallery-existing' &&
                    bgProcessingIndex?.index === idx && (
                      <div className="absolute inset-0 bg-primary/10 backdrop-blur-[1px] flex items-center justify-center z-20">
                        <div className="p-1 bg-white border border-border shadow-lg rounded-sm">
                          <Loader2 className="w-3 h-3 animate-spin text-accent" />
                        </div>
                      </div>
                    )}
                </div>
              ))}

              {imagePreviews.map((src, idx) => (
                <div
                  key={`new-${idx}`}
                  className="relative aspect-square border border-border bg-muted/5 flex items-center justify-center overflow-hidden group"
                >
                  <img
                    src={src}
                    alt="New gallery item"
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setImagesFile((prev) => prev.filter((_, i) => i !== idx));
                      setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
                    }}
                    className="absolute top-2 right-2 bg-red-600 p-1.5 text-white rounded-full hover:bg-red-700 shadow-md transition-transform active:scale-95 z-10"
                    title="Remove Image"
                  >
                    <X className="w-3 h-3" />
                  </button>

                  <div className="absolute bottom-2 right-2 flex gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={() =>
                        setCropTarget({ type: 'gallery-new', index: idx, url: src })
                      }
                      className="bg-accent p-1.5 text-white rounded-full shadow-lg transition-transform active:scale-95 hover:bg-accent/90"
                      title="Crop Image"
                    >
                      <Crop className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={isRemovingBg}
                      onClick={() => handleRemoveBackground('gallery-new', idx)}
                      className="bg-indigo-600 p-1.5 text-white rounded-full shadow-lg disabled:opacity-50 transition-transform active:scale-95 hover:bg-indigo-700"
                      title="Remove Background"
                    >
                      <Eraser className="w-3 h-3" />
                    </button>
                  </div>

                  {isRemovingBg &&
                    bgProcessingIndex?.type === 'gallery-new' &&
                    bgProcessingIndex?.index === idx && (
                      <div className="absolute inset-0 bg-primary/10 backdrop-blur-[1px] flex items-center justify-center z-20">
                        <div className="p-1 bg-white border border-border shadow-lg rounded-sm">
                          <Loader2 className="w-3 h-3 animate-spin text-accent" />
                        </div>
                      </div>
                    )}
                </div>
              ))}

              <label className="aspect-square border-2 border-dashed border-border flex items-center justify-center cursor-pointer bg-muted/10 hover:border-accent transition-colors">
                <Plus className="w-6 h-6 text-muted-foreground" />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImagesChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Middle Section: Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <SeoGeneratorSection
            facts={{
              ...formData,
              categoryName: categories.find((c) => c._id === formData.category)?.name || '',
            }}
            value={formData}
            setValue={setFormData}
            productId={productId}
            hasPhoto={hasAnyPhoto}
          />
          <div className="space-y-8 bg-white p-10 border border-border">
            <div className="border-b border-border pb-4 mb-6">
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
                Product Details
              </h2>
              <p className="text-[11px] text-muted-foreground mt-1">
                Only <span className="font-bold text-primary">Product Name *</span> and{' '}
                <span className="font-bold text-primary">Category *</span> are required. All other
                fields are optional.
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                  Product Name *
                </label>
                <input
                  name="title"
                  placeholder="Enter product name"
                  className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs transition-colors"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Core Sector (Optional)
                  </label>
                  <select
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold uppercase"
                    value={selectedCoreFilter}
                    onChange={(e) => setSelectedCoreFilter(e.target.value)}
                  >
                    <option value="All">All Sectors ({categories.length} categories)</option>
                    <option value="Marine Automation">Marine Automation</option>
                    <option value="Industrial Automation">Industrial Automation</option>
                    <option value="Marine & Industrial Automation">
                      Marine &amp; Industrial Automation
                    </option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Category *
                  </label>
                  <select
                    name="category"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold uppercase"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories
                      .filter(
                        (cat) =>
                          selectedCoreFilter === 'All' ||
                          cat.coreCategory === selectedCoreFilter ||
                          (selectedCoreFilter !== 'Marine & Industrial Automation' &&
                            cat.coreCategory === 'Marine & Industrial Automation')
                      )
                      .map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name} {cat.coreCategory ? `[${cat.coreCategory}]` : ''}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Brand (Optional)
                  </label>
                  <input
                    name="brandName"
                    placeholder="e.g. Siemens"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs"
                    value={formData.brandName}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    SKU (Optional)
                  </label>
                  <input
                    name="sku"
                    placeholder="e.g. SMP-001"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs"
                    value={formData.sku}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-accent uppercase tracking-widest">
                    Manufacturer Part # (Optional)
                  </label>
                  <input
                    name="partNumber"
                    placeholder="e.g. 6ES7315-2EH14-0AB0"
                    className="w-full px-4 py-4 bg-muted/20 border border-accent/40 focus:border-accent outline-none text-xs font-mono font-bold"
                    value={formData.partNumber}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Model Designation (Optional)
                  </label>
                  <input
                    name="modelNumber"
                    placeholder="e.g. CPU 315-2 DP"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs"
                    value={formData.modelNumber}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Hardware Condition
                  </label>
                  <select
                    name="condition"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold uppercase"
                    value={formData.condition}
                    onChange={handleChange}
                  >
                    <option value="new-unused">New / Unused</option>
                    <option value="refurbished-tested">
                      100% Bench &amp; I/O Tested (Refurbished)
                    </option>
                    <option value="brand-new-sealed">Brand New Factory Sealed</option>
                    <option value="new-open-box">New Surplus / Open Box</option>
                    <option value="used-tested">Pre-Owned Tested Working</option>
                    <option value="reconditioned">Fully Reconditioned</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Sector Division
                  </label>
                  <select
                    name="division"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold uppercase"
                    value={formData.division}
                    onChange={handleChange}
                  >
                    <option value="both">Marine &amp; Industrial Automation (Fits Both)</option>
                    <option value="marine-automation">Marine Automation Only</option>
                    <option value="industrial-automation">Industrial Automation Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Stock Availability
                  </label>
                  <select
                    name="availability"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold uppercase"
                    value={formData.availability}
                    onChange={handleChange}
                  >
                    <option value="in-stock">In Stock</option>
                    <option value="on-demand">On Demand</option>
                    <option value="out-of-stock">Out of Stock (Lead Time on Request)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                    Publication Status
                  </label>
                  <select
                    name="status"
                    className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold uppercase"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="research-candidate">Research Candidate (Hidden)</option>
                    <option value="verified">Verified (Ready for Review)</option>
                    <option value="published">Published (Live &amp; Indexable)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-primary uppercase tracking-widest">
                  Warranty (Default: 29 days)
                </label>
                <input
                  name="warranty"
                  placeholder={DEFAULT_PRODUCT_WARRANTY}
                  className="w-full px-4 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs"
                  value={formData.warranty}
                  onChange={handleChange}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    name="imageRightsConfirmed"
                    id="imageRightsConfirmed"
                    className="w-4 h-4 border-primary accent-accent"
                    checked={formData.imageRightsConfirmed}
                    onChange={handleChange}
                  />
                  <label
                    htmlFor="imageRightsConfirmed"
                    className="text-[10px] font-bold text-primary uppercase tracking-widest cursor-pointer"
                  >
                    Own Photo / Image Rights Confirmed
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-4">
                <input
                  type="checkbox"
                  name="featured"
                  id="featured"
                  className="w-4 h-4 border-primary accent-accent"
                  checked={formData.featured}
                  onChange={handleChange}
                />
                <label
                  htmlFor="featured"
                  className="text-[10px] font-bold text-primary uppercase tracking-widest cursor-pointer"
                >
                  Show on Home Page
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="w-full lg:w-1/2 py-5 bg-primary text-white font-bold uppercase tracking-[0.3em] text-xs hover:bg-accent transition-all shadow-2xl flex items-center justify-center gap-4 disabled:opacity-70"
          >
            {isSaving || isUploading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                />
                {isEdit ? 'Updating...' : 'Processing...'}
              </>
            ) : (
              <>
                <Save className="w-5 h-5" /> {isEdit ? 'Save Changes' : 'Add Product'}
              </>
            )}
          </button>
        </div>
      </form>

      {cropTarget && (
        <CropModal
          image={cropTarget.url}
          onCropComplete={onCropComplete}
          onCancel={advanceCropQueue}
        />
      )}
    </div>
  );
}
