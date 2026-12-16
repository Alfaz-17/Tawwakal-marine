"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, ChevronDown, CheckCircle2, X, Mail, FileText, ExternalLink, Copy, Check } from "lucide-react"
import api from "@/lib/api"
import { MarineLoader } from "@/components/common/marine-loader"
import { ProductImage } from "@/components/common/product-image"
import { OrderForm } from "@/components/order-form"
import { motion } from "framer-motion"
import Breadcrumbs from "@/components/seo/breadcrumbs"
import { ProductCard } from "@/components/product-card"
import { PRODUCT_PLACEHOLDER_IMAGE, getProductGalleryImages } from "@/lib/product-image"
import {
  buildProductFaqs,
  buildProductOverview,
  formatProductAvailability,
  formatProductCondition,
} from "@/lib/seo/product-seo"

export default function ProductDetailContent({
  slug,
  initialProduct,
  initialRelatedProducts,
}: {
  slug: string
  initialProduct?: any
  initialRelatedProducts?: any[]
}) {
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

  const scrollToRfq = () => {
    const rfqEl = document.getElementById("rfq-form")
    if (rfqEl) {
      rfqEl.scrollIntoView({ behavior: "smooth", block: "start" })
    }
    window.setTimeout(() => {
      document.getElementById("rfq-company-name")?.focus()
    }, 350)
  }

  useEffect(() => {
    setSelectedImageIndex(0)
  }, [slug])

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
  const primaryPartNumber = product.partNumber || product.sku || ''
  const conditionLabel = formatProductCondition(product.condition)
  const availabilityLabel = formatProductAvailability(product.availability)
  const imageAltBase = `${product.title}${primaryPartNumber ? ` (${primaryPartNumber})` : ''}${brandName ? ` by ${brandName}` : ''} - ${categoryName}`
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
  addSpecRow('Category', categoryName)
  addSpecRow('Condition', conditionLabel)
  addSpecRow('Availability', availabilityLabel)
  addSpecRow('Testing & Inspection', product.testingStatus)
  addSpecRow('Warranty', product.warranty)
  addSpecRow('Dispatch Hub', product.originLocation)

  if (product.specifications && typeof product.specifications === 'object') {
    for (const [key, val] of Object.entries(product.specifications)) {
      addSpecRow(key, val !== null && val !== undefined ? String(val) : '')
    }
  }

  const divisionLabel =
    product.division === 'marine-automation'
      ? 'Marine Automation'
      : product.division === 'industrial-automation'
        ? 'Industrial Automation'
        : null

  return (
    <main className="min-h-screen pb-16 pt-6 sm:pt-8">
      <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <Breadcrumbs 
          items={[
            { label: 'Products', href: '/products' },
            ...(categorySlug ? [{ label: categoryName, href: `/products/${categorySlug}` }] : []),
            { label: product.title, href: `/product/${slug}` }
          ]} 
        />

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mt-6">
          
          {/* Left Column: Image Gallery Slider */}
          <div className="space-y-4">
            {/* Primary Main Image */}
            <div 
              className={`relative aspect-square bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden group ${
                hasUploadedImages && !isMainImageFallback ? "cursor-pointer" : ""
              }`}
              onClick={() => {
                if (hasUploadedImages && !isMainImageFallback) {
                  setLightboxImage(currentDisplayImage)
                }
              }}
            >
              <ProductImage
                src={currentDisplayImage}
                alt={imageAltBase}
                fill
                sizes="(max-width: 768px) 92vw, 560px"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                fallbackClassName="object-contain bg-[#F1F6FA] pb-16 sm:pb-20"
                showMissingNotice
                missingNoticeVariant="detail"
                onRequestMissingPhoto={scrollToRfq}
                onFallbackChange={setIsMainImageFallback}
                priority
              />

              {categorySlug ? (
                <Link
                  href={`/products/${categorySlug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-4 left-4 bg-white/95 backdrop-blur-md text-[#0B153B] hover:text-[#008C95] px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full shadow-xs border border-[#E2E8F0] transition-colors"
                >
                  {categoryName}
                </Link>
              ) : (
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md text-[#0B153B] px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full shadow-xs border border-[#E2E8F0]">
                  {categoryName}
                </div>
              )}
              
              {/* Prev / Next controls */}
              {totalImages > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevImage();
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-primary p-2 rounded-full shadow transition-all"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#0B153B]" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextImage();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-primary p-2 rounded-full shadow transition-all"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5 text-[#0B153B]" />
                  </button>
                </>
              )}
              
              {hasUploadedImages && (
                <div className="absolute bottom-3 right-3 bg-black/60 text-white px-2.5 py-1 text-[11px] font-semibold rounded-lg backdrop-blur-sm">
                  {safeSelectedIndex + 1} / {totalImages}
                </div>
              )}
            </div>
            
            {/* Thumbnails Row */}
            {totalImages > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((img: string, i: number) => (
                  <div 
                    key={`${img}-${i}`} 
                    className={`w-18 h-18 flex-shrink-0 relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${ 
                      safeSelectedIndex === i 
                        ? 'border-[#008C95] ring-2 ring-[#008C95]/20' 
                        : 'border-[#E2E8F0] hover:border-[#008C95]'
                    }`}
                    onClick={() => setSelectedImageIndex(i)}
                  >
                    <ProductImage 
                      src={img} 
                      alt={`${imageAltBase} - View ${i + 1}`} 
                      fill 
                      sizes="72px" 
                      className="object-cover"
                      fallbackClassName="object-contain bg-[#F1F6FA]"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Quick Stockist Assurance */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#008C95] shrink-0" />
                Live chassis &amp; nameplate photographs available on request
              </span>
              <span className="font-bold text-[#0B153B] uppercase text-[11px] shrink-0">Bhavnagar Warehouse</span>
            </div>
          </div>

          {/* Right Column: Details & RFQ Form */}
          <div className="flex flex-col">
            <div>
              {/* Badges Row: Brand, Division, Condition & Availability */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {brandName && (
                  <Link
                    href={`/brand/${encodeURIComponent(brandName)}`}
                    className="px-2.5 py-0.5 rounded-full bg-[#0095A8]/10 hover:bg-[#0095A8]/20 text-[#0095A8] border border-[#0095A8]/25 text-[11px] font-extrabold uppercase tracking-wider transition-colors"
                  >
                    {brandName}
                  </Link>
                )}
                {divisionLabel && (
                  <Link
                    href={`/products?division=${product.division}`}
                    className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#061D45] border border-slate-200 text-[11px] font-bold uppercase tracking-wider transition-colors"
                  >
                    {divisionLabel}
                  </Link>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-[#061D45]/10 text-[#061D45] border border-[#061D45]/20 text-[11px] font-bold uppercase tracking-wider">
                  {conditionLabel}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/25 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {availabilityLabel}
                </span>
              </div>

              <h1 className="font-sans text-2xl sm:text-3xl font-black text-primary mb-2 uppercase tracking-tight leading-tight">
                {product.title}
              </h1>

              <p className="text-[11px] text-slate-600 font-medium mb-2">
                {product.availability === 'in-stock'
                  ? 'Listed as warehouse stock. Request live chassis & nameplate photos with your enquiry.'
                  : 'Stockist supply — send a Quick Enquiry to confirm warehouse availability and unit photos.'}
              </p>

              {/* Part Number & Model Summary */}
              {(primaryPartNumber || (product.modelNumber && product.modelNumber !== primaryPartNumber)) && (
                <div className="flex flex-wrap items-center gap-4 py-2.5 border-y border-[#E2E8F0] my-3">
                  {primaryPartNumber && (
                    <div className="text-xs flex items-center gap-1.5">
                      <span className="text-slate-500 font-semibold uppercase tracking-wider">Part Number: </span>
                      <span className="font-mono font-black text-[#061D45] text-sm bg-slate-100 px-2 py-0.5 rounded">{primaryPartNumber}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyPart(primaryPartNumber)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#CBD5E1] bg-white hover:border-[#008C95] text-[10px] font-bold uppercase text-[#0B153B] transition-colors cursor-pointer"
                        title="Copy part number"
                      >
                        {copiedPart ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-[#008C95]" />}
                        <span>{copiedPart ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                  {product.modelNumber && product.modelNumber !== primaryPartNumber && (
                    <div className="text-xs">
                      <span className="text-slate-500 font-semibold uppercase tracking-wider">Model: </span>
                      <span className="font-semibold text-[#061D45] text-sm bg-slate-100 px-2 py-0.5 rounded">{product.modelNumber}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Quick Action Buttons: Quick Enquiry, Email & Datasheet */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <button
                  type="button"
                  onClick={scrollToRfq}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#008C95] hover:bg-[#061D45] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Send Quick Enquiry</span>
                </button>

                <a
                  href={`mailto:sales@tawwakalautomation.com?subject=${encodeURIComponent(`Enquiry: ${product.title} (${primaryPartNumber || product.modelNumber || slug})`)}&body=${encodeURIComponent(`Hello Tawwakal Automation,\n\nPlease share availability confirmation, dispatch lead time, and unit/nameplate photos for:\nProduct: ${product.title}\nPart/Model: ${primaryPartNumber || product.modelNumber || "N/A"}\nDelivery Country / Port:\n`)}`}
                  onClick={() => {
                    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
                      (window as any).gtag('event', 'email_rfq_click', { product_slug: slug, product_title: product.title })
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#061D45] hover:bg-[#0095A8] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm hover:-translate-y-0.5"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Sales Desk</span>
                </a>

                {product.datasheetUrl && (
                  <a
                    href={product.datasheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#061D45] border border-[#CBD5E1] font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    <ExternalLink className="w-4 h-4 text-[#008C95]" />
                    <span>OEM Datasheet</span>
                  </a>
                )}
              </div>

              {product.description && (
                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed mb-4 border-l-2 border-[#0095A8] pl-3.5 whitespace-pre-line">
                  {product.description}
                </p>
              )}

              {productOverview.partVariants.length > 1 && (
                <div className="mb-4 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-slate-500 mr-1">
                    Part Number Formats:
                  </span>
                  {productOverview.partVariants.map((variant) => (
                    <Link
                      key={variant}
                      href={`/products?q=${encodeURIComponent(variant)}`}
                      className="font-mono px-2 py-0.5 rounded bg-slate-100 hover:bg-[#008C95]/10 text-[#0B153B] hover:text-[#008C95] border border-[#E2E8F0] transition-colors"
                    >
                      {variant}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Inline Click-to-RFQ Form Section */}
            <section
              id="rfq-form"
              className="my-4 p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#CBD5E1] scroll-mt-28 shadow-2xs"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0B153B]">
                    Quick Enquiry
                  </h2>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Share company name &amp; contact for quotation and unit photos.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#008C95]/10 text-[#008C95] text-[10px] font-bold uppercase tracking-wider">
                  2 Fields
                </span>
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

            {/* Technical Specifications & Identification Table */}
            {specRows.length > 0 && (
              <section className="mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B153B] mb-2.5">
                  Technical Specifications &amp; Part Identification
                </h2>
                <div className="border border-[#E2E8F0] rounded-2xl overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <tbody>
                      {specRows.map((row, idx) => (
                        <tr
                          key={row.label}
                          className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAF8F5]'} border-b border-[#E2E8F0] last:border-b-0`}
                        >
                          <th scope="row" className="w-2/5 p-2.5 font-semibold text-muted-foreground uppercase align-top">
                            {row.label}
                          </th>
                          <td className="p-2.5 font-medium text-[#0B153B]">
                            {row.label === 'Manufacturer / OEM' && brandName ? (
                              <Link href={`/brand/${encodeURIComponent(brandName)}`} className="text-[#008C95] hover:underline font-bold">
                                {row.value}
                              </Link>
                            ) : row.label === 'Category' && categorySlug ? (
                              <Link href={`/products/${categorySlug}`} className="text-[#008C95] hover:underline font-bold">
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

            {/* Searchable Tags / Cross-Reference Links */}
            {Array.isArray(product.keywords) && product.keywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
                  Related Tags:
                </span>
                {product.keywords.slice(0, 6).map((kw: string) => (
                  <Link
                    key={kw}
                    href={`/products?q=${encodeURIComponent(kw)}`}
                    className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-[#008C95]/10 text-slate-700 hover:text-[#008C95] text-[10px] font-semibold transition-colors"
                  >
                    {kw}
                  </Link>
                ))}
              </div>
            )}

            {/* General Direct Enquiry CTA */}
            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-muted-foreground">
              <span>Have a question about this equipment?</span>
              <Link href="/contact" className="text-[#008C95] font-bold hover:underline flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>

        {/* Product Overview & Procurement Notes Section (Rich SEO Content) */}
        <section className="mt-10 pt-8 border-t border-[#E2E8F0]">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2.5">
                Equipment Overview &amp; Industrial Applications
              </h2>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed mb-2.5">
                {productOverview.summary}
              </p>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed">
                {productOverview.applicationNotes}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2.5">
                Condition Grading &amp; Worldwide Dispatch
              </h2>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed mb-2.5">
                {productOverview.conditionVerification}
              </p>
              {productOverview.partVariants.length > 0 && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-[#0B153B]">Indexed Identifiers:</strong>{' '}
                  {productOverview.partVariants.join(', ')}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Product & Procurement FAQ Section (Synced with FAQPage JSON-LD) */}
        {faqs.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <h2 className="text-base sm:text-lg font-bold text-[#0B153B] uppercase tracking-wider mb-4">
              Procurement &amp; Technical FAQs
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group p-4 sm:p-5 bg-white rounded-2xl border border-[#E2E8F0]"
                >
                  <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-bold text-xs sm:text-sm text-[#0B153B]">
                    <span>{faq.question}</span>
                    <ChevronDown className="w-4 h-4 text-[#008C95] shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-xs text-foreground/80 leading-relaxed">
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
              Verified Operational Feedback
            </h2>
            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              {product.reviews.map((rev: any, i: number) => (
                <div key={i} className="p-4 sm:p-5 bg-white rounded-2xl border border-[#E2E8F0]">
                  <div className="flex text-[#008C95] mb-2">
                    {[...Array(rev.rating || 5)].map((_, s) => (
                      <span key={s}>★</span>
                    ))}
                  </div>
                  <p className="text-xs text-foreground/80 leading-relaxed mb-2.5">&ldquo;{rev.comment}&rdquo;</p>
                  <p className="text-[11px] font-bold text-[#0B153B] uppercase tracking-wider">
                    {rev.userName || "Verified Client"} &bull; {rev.date ? new Date(rev.date).toLocaleDateString() : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base sm:text-lg font-bold text-[#0B153B] uppercase tracking-wider">
                Related Equipment &amp; Spares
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
            className="absolute top-6 right-6 text-white hover:text-accent transition-colors z-50"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image lightbox"
          >
            <X className="w-8 h-8" />
          </button>
          <div className="relative max-w-4xl max-h-[85vh] w-full h-full" onClick={(e) => e.stopPropagation()}>
            <ProductImage
              src={lightboxImage}
              alt={imageAltBase}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </motion.div>
      )}
    </main>
  );
}
