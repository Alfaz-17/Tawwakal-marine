"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronLeft, ChevronRight, ChevronDown, X, Mail, ExternalLink, Copy, Check } from "lucide-react"
import api from "@/lib/api"
import { MarineLoader } from "@/components/common/marine-loader"
import { ProductImage } from "@/components/common/product-image"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"
import { OrderForm } from "@/components/order-form"
import { motion } from "framer-motion"
import Breadcrumbs from "@/components/seo/breadcrumbs"
import { ProductCard } from "@/components/product-card"
import { PRODUCT_PLACEHOLDER_IMAGE, getProductGalleryImages } from "@/lib/product-image"
import {
  buildProductFaqs,
  buildProductImageSeoEntries,
  buildProductOverview,
  formatProductAvailability,
  formatProductCondition,
  formatSeoDisplayDate,
  resolveProductWarranty,
} from "@/lib/seo/product-seo"

export default function ProductDetailContent({
  slug,
  initialProduct,
  initialRelatedProducts,
  relatedBlogs = [],
}: {
  slug: string
  initialProduct?: any
  initialRelatedProducts?: any[]
  relatedBlogs?: any[]
}) {
  const { openQuickEnquiry, setActivePageContext } = useQuickEnquiry()
  const [product, setProduct] = useState<any>(initialProduct || null)
  const [relatedProducts, setRelatedProducts] = useState<any[]>(initialRelatedProducts || [])
  const [loading, setLoading] = useState(!initialProduct)
  const [lightboxImage, setLightboxImage] = useState<string | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isMainImageFallback, setIsMainImageFallback] = useState(false)
  const [copiedPart, setCopiedPart] = useState(false)

  const handleCopyPart = (val: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val).then(() => {
        setCopiedPart(true)
        window.setTimeout(() => setCopiedPart(false), 1800)
      }).catch(() => {})
    }
  }

  const handleOpenEnquiry = () => {
    if (!product) return
    openQuickEnquiry({
      productId: product._id,
      productTitle: product.title,
      partNumber: product.partNumber || product.sku || undefined,
      modelNumber: product.modelNumber || undefined,
      brandName: product.brandName || product.brand?.name || undefined,
      conditionLabel: formatProductCondition(product.condition),
      availabilityLabel: product.availability === "in-stock" ? "In Stock" : "Available on Request",
      defaultCondition: product.condition,
    })
  }

  useEffect(() => {
    setSelectedImageIndex(0)
  }, [slug])

  useEffect(() => {
    if (!product) return
    setActivePageContext({
      productId: product._id,
      productTitle: product.title,
      partNumber: product.partNumber || product.sku || undefined,
      modelNumber: product.modelNumber || undefined,
      brandName: product.brandName || product.brand?.name || undefined,
      conditionLabel: formatProductCondition(product.condition),
      source: 'product-page',
    })
  }, [product, setActivePageContext])

  useEffect(() => {
    let isMounted = true
    const fetchProduct = async () => {
      try {
        if (!initialProduct) setLoading(true);
        const currentData = initialProduct || (await api.get(`/products/${slug}`)).data;
        if (!isMounted) return;
        if (!initialProduct) setProduct(currentData);

        if ((!initialRelatedProducts || initialRelatedProducts.length === 0)) {
          const brandQ = currentData?.brandName || currentData?.brand?.name
          const catId = currentData?.category?._id || currentData?.category
          const endpoint = brandQ
            ? `/products?brand=${encodeURIComponent(brandQ)}&limit=6`
            : catId
              ? `/products?category=${catId}&limit=6`
              : null
          if (endpoint) {
            const relatedRes = await api.get(endpoint)
            if (isMounted && Array.isArray(relatedRes.data)) {
              const related = relatedRes.data
                .filter((p: any) => p._id !== currentData._id)
                .slice(0, 4)
              setRelatedProducts(related)
            }
          }
        }
      } catch (err) {
        console.error("Error fetching product:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (slug) fetchProduct();
    return () => { isMounted = false }
  }, [slug, initialProduct, initialRelatedProducts]);

  if (loading) return <MarineLoader />;
  if (!product) return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4 pt-16">
      <h2 className="text-xl font-bold text-[#0B153B]">Equipment Record Not Found</h2>
      <Link href="/products" className="px-5 py-2.5 bg-[#008C95] text-white font-bold uppercase text-xs tracking-wider rounded-xl">
        Return to Products
      </Link>
    </div>
  );

  const galleryImages = getProductGalleryImages(product);
  const hasUploadedImages = galleryImages.length > 0;
  const totalImages = hasUploadedImages ? galleryImages.length : 1;
  const safeSelectedIndex = Math.min(selectedImageIndex, totalImages - 1);

  const handlePrevImage = () => {
    setSelectedImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
  };

  const currentDisplayImage = hasUploadedImages
    ? galleryImages[safeSelectedIndex]
    : PRODUCT_PLACEHOLDER_IMAGE;

  const brandName = product.brandName || product.brand?.name || null
  const categoryName = product.category?.name || "Marine & Industrial Equipment"
  const categorySlug = product.category?.slug || product.category?._id
  const primaryPartNumber = product.partNumber || product.modelNumber || product.sku || ''
  const rawDescriptionClean = String(product.description || '')
    .replace(/^#{1,4}\s+/gm, '')
    .trim()
  const displayTitle =
    product.title && product.title.length > 5 && product.title === product.title.toUpperCase()
      ? product.title.replace(/\b([A-Za-z]{2,})\b/g, (w: string) =>
          ['HMI', 'PLC', 'VFD', 'PCB', 'OMD', 'CPU', 'DC', 'AC', 'QX41', 'QX82', 'QY81P'].includes(w.toUpperCase())
            ? w.toUpperCase()
            : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
      : product.title
  const conditionLabel = formatProductCondition(product.condition)
  const availabilityLabel = formatProductAvailability(product.availability)
  const imageAltBase = `${product.title}${primaryPartNumber ? ` (${primaryPartNumber})` : ''}${brandName ? ` by ${brandName}` : ''} - ${categoryName}`
  const imageSeoEntries = buildProductImageSeoEntries(product, slug, galleryImages)
  const faqs = buildProductFaqs(product)
  const productOverview = buildProductOverview(product)

  const specRows: Array<{ label: string; value: string }> = []
  const seenLabels = new Set<string>()
  const addSpecRow = (label: string, value?: string | null) => {
    const cleanValue = value ? String(value).trim() : ''
    if (!cleanValue) return
    const key = label.trim().toLowerCase()
    if (seenLabels.has(key)) return
    seenLabels.add(key)
    specRows.push({ label: label.trim(), value: cleanValue })
  }

  addSpecRow('Manufacturer / OEM', brandName)
  addSpecRow('Part Number', product.partNumber)
  addSpecRow('Model Number', product.modelNumber && product.modelNumber !== product.partNumber ? product.modelNumber : null)
  addSpecRow('SKU', product.sku && product.sku !== product.partNumber ? product.sku : null)
  addSpecRow('GTIN / EAN', product.gtin)
  addSpecRow('Category', categoryName)
  addSpecRow('Condition', conditionLabel)
  addSpecRow('Availability', availabilityLabel)
  addSpecRow('Lead Time', product.leadTime)
  const warrantyLabel = resolveProductWarranty(product.warranty)
  const warrantyChip = /^\d+\s*days?$/i.test(warrantyLabel)
    ? `${warrantyLabel.replace(/\s+/g, '-').replace(/days$/i, 'day')} warranty`
    : /\bwarranty\b/i.test(warrantyLabel)
      ? warrantyLabel
      : `${warrantyLabel} warranty`
  addSpecRow('Testing & Inspection', product.testingStatus || 'Testing video available on request')
  addSpecRow('Test / Verification Method', product.testMethod)
  addSpecRow('Warranty', warrantyLabel)
  addSpecRow('Returns', 'Easy returns — confirmed before order')
  addSpecRow('Shipping', 'Free shipping')
  addSpecRow('Price', 'Request quote above')
  addSpecRow('Ships From', product.originLocation)
  addSpecRow('Country of Origin', product.countryOfOrigin)
  addSpecRow('Hardware Revision', product.hardwareRevision)
  addSpecRow('Firmware Revision', product.firmwareRevision)
  addSpecRow('Weight', product.weight)
  addSpecRow('Dimensions', product.dimensions)
  if (Array.isArray(product.approvals) && product.approvals.length > 0) {
    addSpecRow('Standards / Approvals', product.approvals.join(', '))
  }
  if (Array.isArray(product.replaces) && product.replaces.length > 0) {
    addSpecRow('Replaces', product.replaces.join(', '))
  }
  if (Array.isArray(product.successorParts) && product.successorParts.length > 0) {
    addSpecRow('Successor Parts', product.successorParts.join(', '))
  }
  if (productOverview.partVariants.length > 1) {
    addSpecRow('Part Number Formats', productOverview.partVariants.join(', '))
  }
  addSpecRow('Inspection Reference', product.verificationSource)

  if (product.specifications && typeof product.specifications === 'object') {
    for (const [key, val] of Object.entries(product.specifications)) {
      const kLow = key.trim().toLowerCase()
      if (brandName && kLow === 'manufacturer') continue
      if (categoryName && kLow === 'equipment category') continue
      if (primaryPartNumber && kLow === 'part / model number') continue
      addSpecRow(key, val !== null && val !== undefined ? String(val) : '')
    }
  }

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] pb-24 sm:pb-16 pt-4 sm:pt-8">
      <article className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 min-w-0">

        {/* Clean Breadcrumb Navigation */}
        <Breadcrumbs
          items={[
            { label: 'Products', href: '/products' },
            ...(categorySlug ? [{ label: categoryName, href: `/products/${categorySlug}` }] : []),
            { label: product.title, href: `/product/${slug}` }
          ]}
        />

        {/* Clean 2-Column Main Datasheet Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 mt-4 sm:mt-6 items-start">

          {/* Left Column: Clean Framed Photo Gallery */}
          <div className="min-w-0 w-full lg:col-span-5 lg:sticky lg:top-24 space-y-3">
            <div
              className={`relative aspect-square bg-white border border-[#CBD5E1] p-2 sm:p-3 shadow-xs overflow-hidden group ${
                hasUploadedImages && !isMainImageFallback ? "cursor-pointer" : ""
              }`}
              onClick={() => {
                if (hasUploadedImages && !isMainImageFallback) {
                  setLightboxImage(currentDisplayImage)
                }
              }}
            >
              <div className="relative w-full h-full bg-white overflow-hidden">
                <ProductImage
                  src={currentDisplayImage}
                  alt={imageSeoEntries[safeSelectedIndex]?.alt || imageAltBase}
                  title={imageSeoEntries[safeSelectedIndex]?.title || imageAltBase}
                  fill
                  sizes="(max-width: 768px) 92vw, 560px"
                  className="object-contain group-hover:scale-105 transition-transform duration-300"
                  fallbackClassName="object-contain bg-[#F1F6FA] pb-20 sm:pb-24"
                  showMissingNotice
                  missingNoticeVariant="detail"
                  onRequestMissingPhoto={handleOpenEnquiry}
                  onFallbackChange={setIsMainImageFallback}
                  preload
                />
              </div>

              {totalImages > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevImage();
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white border border-[#CBD5E1] text-[#0B153B] p-2 shadow-sm transition-all cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextImage();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white border border-[#CBD5E1] text-[#0B153B] p-2 shadow-sm transition-all cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {hasUploadedImages && totalImages > 1 && (
                <div className="absolute bottom-3 right-3 bg-[#0B153B]/75 text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  {safeSelectedIndex + 1} / {totalImages}
                </div>
              )}
            </div>

            {totalImages > 1 && (
              <div className="w-full min-w-0 flex gap-2 overflow-x-auto pb-1">
                {galleryImages.map((img: string, i: number) => (
                  <button
                    type="button"
                    key={`${img}-${i}`}
                    className={`w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 relative overflow-hidden border-2 bg-white cursor-pointer transition-all ${
                      safeSelectedIndex === i
                        ? 'border-[#008C95]'
                        : 'border-[#E2E8F0] hover:border-[#008C95]'
                    }`}
                    onClick={() => setSelectedImageIndex(i)}
                  >
                    <ProductImage
                      src={img}
                      alt={imageSeoEntries[i]?.alt || `${imageAltBase} - View ${i + 1}`}
                      title={imageSeoEntries[i]?.title || imageAltBase}
                      fill
                      sizes="160px"
                      className="object-cover"
                      fallbackClassName="object-contain bg-[#F1F6FA]"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Quiet Structured Overview -> White Quotation Card -> Technical Data Sheet */}
          <div className="min-w-0 w-full lg:col-span-7 flex flex-col">
            {/* Eyebrow & Bold Heading */}
            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5 break-words">
              {brandName ? `${brandName} · Product Details` : 'Product Details'}
            </div>

            <h1 className="font-sans text-xl sm:text-3xl font-black text-[#0B153B] uppercase tracking-tight leading-tight mb-3.5 break-words">
              {displayTitle}
            </h1>

            {/* Crisp Dark Primary Spec / Part Chip */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-5 min-w-0">
              {primaryPartNumber ? (
                <div className="inline-flex items-center gap-2 bg-[#0B153B] text-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider max-w-full">
                  <span className="font-mono break-all">Part No: {primaryPartNumber}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyPart(primaryPartNumber)}
                    className="inline-flex items-center text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Copy part number"
                    aria-label="Copy part number"
                  >
                    {copiedPart ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              ) : null}

              <span className="inline-flex items-center px-3 py-1.5 bg-white border border-[#CBD5E1] text-xs font-bold uppercase tracking-wider text-[#334155] max-w-full break-words">
                {conditionLabel}
              </span>
            </div>

            {/* Clean Left-Bordered Overview Text */}
            <p className="text-sm text-[#475569] leading-relaxed border-l-2 border-[#008C95] pl-3.5 sm:pl-4 mb-6 whitespace-pre-line break-words">
              {rawDescriptionClean || productOverview.summary}
            </p>

            {/* Primary Conversion Box (Clean Single Action — No Clutter) */}
            <div className="bg-white border border-[#CBD5E1] p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 min-w-0">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1">
                  Price &amp; Availability
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-[#0B153B] tracking-tight">
                  {availabilityLabel}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {product.availability === 'in-stock'
                    ? 'Ask below for today’s price, real unit photos, testing video, and shipping cost.'
                    : 'Ask below to check price, stock timing, real unit photos, and delivery.'}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2 text-[10px] font-semibold text-[#334155]">
                  {[warrantyChip, 'Real photos before shipping', 'Easy returns', 'Worldwide delivery'].map((item) => <span key={item} className="border border-[#DCE5EB] bg-[#F8FAFC] px-2 py-1">{item}</span>)}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 w-full sm:w-auto sm:min-w-52">
                <button
                  type="button"
                  onClick={handleOpenEnquiry}
                  className="w-full sm:w-auto bg-[#008C95] hover:bg-[#0B153B] text-white px-6 sm:px-7 py-3.5 text-xs font-bold uppercase tracking-widest transition-colors shadow-xs cursor-pointer text-center rounded-xl"
                >
                  Get Price &amp; Photos
                </button>
              </div>
            </div>

            {/* Direct Quote Box (Placed Immediately Below Availability for Higher Conversion) */}
            <section
              id="rfq-form"
              aria-labelledby="product-rfq-heading"
              className="mb-7 bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-6 shadow-xs scroll-mt-24 min-w-0"
            >
              <div className="mb-4 pb-3 border-b border-[#E2E8F0]">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1">
                  Fast Free Quote
                </div>
                <h2
                  id="product-rfq-heading"
                  className="text-sm sm:text-base font-extrabold text-[#0B153B] uppercase tracking-tight"
                >
                  Get Today&apos;s Price &amp; Real Photos
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Product name is already filled in. Enter quantity, your name, and email to get price and unit photos.
                </p>
              </div>
              <OrderForm
                mode="inline"
                nameInputId="rfq-company-name"
                productId={product._id}
                productTitle={product.title}
                partNumber={primaryPartNumber || undefined}
                modelNumber={product.modelNumber || undefined}
                brandName={brandName || undefined}
                conditionLabel={conditionLabel}
                defaultCondition={product.condition}
              />
            </section>

            {/* Quiet Direct Contact / Datasheet Links */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 mb-7 min-w-0">
              <a
                href={`mailto:sales@tawwakalautomation.com?subject=${encodeURIComponent(`Quote Request: ${product.title} (${primaryPartNumber || product.modelNumber || slug})`)}&body=${encodeURIComponent(`Hello Tawwakal Automation,\n\nPlease share availability confirmation, quotation, and unit/nameplate photos for:\nProduct: ${product.title}\nPart/Model: ${primaryPartNumber || product.modelNumber || "N/A"}\nDelivery Country / Port:\n`)}`}
                onClick={() => {
                  if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
                    (window as any).gtag('event', 'email_rfq_click', { product_slug: slug, product_title: product.title })
                  }
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0B153B] hover:text-[#008C95] transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#008C95] shrink-0" />
                <span>sales@tawwakalautomation.com</span>
              </a>

              {product.datasheetUrl && (
                <a
                  href={product.datasheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0B153B] hover:text-[#008C95] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#008C95] shrink-0" />
                  <span>Product Datasheet</span>
                </a>
              )}
            </div>

            {/* Technical Data Sheet Table (Structured & Immediately Scannable) */}
            {specRows.length > 0 && (
              <section aria-labelledby="datasheet-heading" className="min-w-0">
                <h2
                  id="datasheet-heading"
                  className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#008C95] pb-2.5 border-b border-[#E2E8F0] mb-4"
                >
                  Product Specifications
                </h2>

                <div className="bg-white border border-[#CBD5E1] shadow-2xs overflow-x-auto">
                  <table className="w-full table-fixed sm:table-auto text-left border-collapse">
                    <tbody>
                      {specRows.map((row, idx) => (
                        <tr
                          key={row.label}
                          className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'} border-b border-[#E2E8F0] last:border-b-0`}
                        >
                          <th
                            scope="row"
                            className="w-[42%] sm:w-[38%] px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#0B153B] border-r border-[#E2E8F0] align-top break-words"
                          >
                            {row.label}
                          </th>
                          <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-[#334155] [overflow-wrap:anywhere] break-words">
                            {row.label === 'Manufacturer / OEM' && brandName ? (
                              <Link href={`/brand/${encodeURIComponent(brandName)}`} className="text-[#008C95] hover:underline font-semibold">
                                {row.value}
                              </Link>
                            ) : row.label === 'Category' && categorySlug ? (
                              <Link href={`/products/${categorySlug}`} className="text-[#008C95] hover:underline font-semibold">
                                {row.value}
                              </Link>
                            ) : (
                              row.value
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Product Overview & Procurement Notes Section (Rich SEO Content Below Fold) */}
        <section className="mt-10 pt-8 border-t border-[#E2E8F0]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="min-w-0 p-4 sm:p-6 bg-white border border-[#CBD5E1]">
              <h2 id="product-overview-heading" className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2.5">
                About This Product
              </h2>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed mb-2.5 break-words">
                {productOverview.summary}
              </p>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed break-words">
                {productOverview.applicationNotes}
              </p>
            </div>

            <div className="min-w-0 p-4 sm:p-6 bg-white border border-[#CBD5E1]">
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2.5">
                Condition &amp; Delivery
              </h2>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed break-words">
                {productOverview.conditionVerification}
              </p>

              <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] text-xs text-slate-700 leading-relaxed space-y-1.5">
                <p>
                  Every price reply includes the {warrantyChip}, real product photos, easy returns, and worldwide shipping options.
                </p>
                <p className="text-[11px] text-slate-500">
                  Listing Last Updated:{" "}
                  <time
                    dateTime={
                      formatSeoDisplayDate(
                        product.updatedAt || product.seoLastUpdated || product.seoGeneratedAt || product.createdAt
                      ).iso
                    }
                    className="font-semibold text-slate-700"
                  >
                    {
                      formatSeoDisplayDate(
                        product.updatedAt || product.seoLastUpdated || product.seoGeneratedAt || product.createdAt
                      ).label
                    }
                  </time>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Resolution Physical Unit Photo Gallery (All Angles Crawlable & Individually Indexable) */}
        {imageSeoEntries.length > 0 && (
          <section aria-labelledby="unit-photos-heading" className="mt-10 pt-8 border-t border-[#E2E8F0]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div className="min-w-0">
                <h2 id="unit-photos-heading" className="text-base sm:text-lg font-bold text-[#0B153B] uppercase tracking-wider">
                  Unit Photos ({imageSeoEntries.length})
                </h2>
                <p className="text-xs text-slate-600 mt-1 break-words">
                  Photos of {product.title}{primaryPartNumber ? ` (${primaryPartNumber})` : ''}. Click any photo to zoom.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {imageSeoEntries.map((imgEntry, idx) => (
                <figure
                  key={imgEntry.url}
                  onClick={() => {
                    setActivePageContext({
                      productId: product._id,
                      productTitle: product.title,
                      partNumber: primaryPartNumber || undefined,
                      modelNumber: product.modelNumber || undefined,
                      brandName: brandName || undefined,
                      conditionLabel,
                      source: 'image-section',
                    })
                    setLightboxImage(imgEntry.url)
                  }}
                  className="min-w-0 group bg-white border border-[#CBD5E1] hover:border-[#008C95] overflow-hidden cursor-pointer transition-colors"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#F8FAFC] overflow-hidden">
                    <Image
                      src={imgEntry.url}
                      alt={imgEntry.alt}
                      title={imgEntry.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 280px"
                      className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <figcaption className="px-3 py-2 border-t border-[#E2E8F0] bg-white text-[11px] font-medium text-[#334155] leading-snug line-clamp-2">
                    {product.title}{primaryPartNumber ? ` (${primaryPartNumber})` : ''} — {imageSeoEntries.length > 1 ? `Photo ${idx + 1} of ${imageSeoEntries.length}` : 'Unit Photo'}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Product & Procurement FAQ Section (Synced with FAQPage JSON-LD) */}
        {faqs.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <h2 className="text-base sm:text-lg font-bold text-[#0B153B] uppercase tracking-wider mb-4">
              Common Questions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="min-w-0 group p-4 sm:p-5 bg-white rounded-2xl border border-[#E2E8F0]"
                >
                  <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-bold text-xs sm:text-sm text-[#0B153B]">
                    <span className="min-w-0 break-words">{faq.question}</span>
                    <ChevronDown className="w-4 h-4 text-[#008C95] shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-xs text-foreground/80 leading-relaxed break-words">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Customer / Installation Verification Section */}
        {product.reviews && product.reviews.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <h2 className="text-base sm:text-lg font-bold text-[#0B153B] uppercase tracking-wider mb-4">
              Customer Reviews
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {product.reviews.map((rev: any, i: number) => (
                <div key={i} className="min-w-0 p-4 sm:p-5 bg-white rounded-2xl border border-[#E2E8F0]">
                  <div className="flex text-[#008C95] mb-2">
                    {[...Array(rev.rating || 5)].map((_, s) => (
                      <span key={s}>★</span>
                    ))}
                  </div>
                  <p className="text-xs text-foreground/80 leading-relaxed mb-2.5 break-words">&ldquo;{rev.comment}&rdquo;</p>
                  <p className="text-[11px] font-bold text-[#0B153B] uppercase tracking-wider">
                    {rev.userName || "Verified Client"} &bull; {rev.date ? new Date(rev.date).toLocaleDateString() : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {(brandName || categorySlug || relatedBlogs.length > 0) && (
          <section className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <h2 className="text-lg font-bold text-[#0B153B] mb-4">Explore related pages</h2>
            <ul className="flex flex-wrap gap-3 text-sm text-[#008C95] font-semibold">
              {brandName && <li><Link className="hover:underline" href={`/brand/${encodeURIComponent(brandName)}`}>All {brandName} products</Link></li>}
              {categorySlug && <li><Link className="hover:underline" href={`/products/${encodeURIComponent(categorySlug)}`}>All {categoryName}</Link></li>}
              {relatedBlogs.map(blog => <li key={blog.slug}><Link className="hover:underline" href={`/blog/${encodeURIComponent(blog.slug)}`}>{blog.title}</Link></li>)}
            </ul>
          </section>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h2 className="text-base sm:text-lg font-bold text-[#0B153B] uppercase tracking-wider">
                Related Products
              </h2>
              {brandName ? (
                <Link
                  href={`/brand/${encodeURIComponent(brandName)}`}
                  className="text-xs font-bold uppercase tracking-wider text-[#008C95] hover:underline"
                >
                  View All {brandName} Spares &rarr;
                </Link>
              ) : categorySlug ? (
                <Link
                  href={`/products/${categorySlug}`}
                  className="text-xs font-bold uppercase tracking-wider text-[#008C95] hover:underline"
                >
                  View All in {categoryName} &rarr;
                </Link>
              ) : null}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} />
              ))}
            </div>
          </section>
        )}

      </article>

      {/* Mobile Sticky Bottom Quote Bar for Higher Product Conversion */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[#CBD5E1] px-3 py-2.5 shadow-[0_-4px_16px_rgba(11,21,59,0.08)] flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#008C95] truncate">
            {availabilityLabel}
          </div>
          <div className="text-xs font-bold text-[#0B153B] truncate">
            {primaryPartNumber || product.title}
          </div>
        </div>
        <button
          type="button"
          onClick={handleOpenEnquiry}
          className="shrink-0 bg-[#008C95] hover:bg-[#0B153B] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow-xs cursor-pointer"
        >
          Get Price &amp; Photos
        </button>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#0B153B]/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button 
            className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white hover:text-accent transition-colors z-50"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image lightbox"
          >
            <X className="w-8 h-8" />
          </button>
          <div className="relative max-w-4xl max-h-[85dvh] w-full h-full" onClick={(e) => e.stopPropagation()}>
            <ProductImage
              src={lightboxImage}
              alt={imageAltBase}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </motion.div>
      )}
    </main>
  );
}
