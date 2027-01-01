"use client"

import { useState, useEffect, useMemo } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Search, ChevronRight, ShieldCheck, Globe, FileText, CheckCircle2, Layers, Cpu, Wrench } from "lucide-react"
import api from "@/lib/api"
import { MarineLoader } from "@/components/common/marine-loader"
import { motion, AnimatePresence } from "framer-motion"
import { ProductCard } from "@/components/product-card"
import Breadcrumbs from "@/components/seo/breadcrumbs"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"
import { getCategorySeoProfile } from "@/lib/seo/category-seo"

interface CategoryContentProps {
  initialProducts?: any[]
  initialCategory?: any
  initialAllCategories?: any[]
}

export default function CategoryContent({
  initialProducts,
  initialCategory,
  initialAllCategories,
}: CategoryContentProps) {
  const { openQuickEnquiry, setActivePageContext } = useQuickEnquiry()
  const params = useParams()
  const categorySlug = params.category as string

  const hasInitial = Array.isArray(initialProducts) && Array.isArray(initialAllCategories)
  const [products, setProducts] = useState<any[]>(initialProducts || [])
  const [categoryInfo, setCategoryInfo] = useState<any>(initialCategory || null)
  const [allCategories, setAllCategories] = useState<any[]>(initialAllCategories || [])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(!hasInitial)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 24

  useEffect(() => {
    setCurrentPage(1)
    setSearchTerm("")
  }, [categorySlug])

  useEffect(() => {
    if (hasInitial) {
      setProducts(initialProducts || [])
      setCategoryInfo(initialCategory || null)
      setAllCategories(initialAllCategories || [])
      setLoading(false)
      return
    }

    let isMounted = true
    const fetchData = async () => {
      try {
        setLoading(true)
        const [categoriesRes, productsRes] = await Promise.all([
          api.get("/categories"),
          api.get(`/products?category=${categorySlug}`)
        ])

        if (!isMounted) return

        let foundCategory: any = null
        if (Array.isArray(categoriesRes.data)) {
          setAllCategories(categoriesRes.data)
          foundCategory = categoriesRes.data.find((c: any) =>
            c.slug === categorySlug || c._id === categorySlug
          )
          setCategoryInfo(foundCategory)
        }

        if (Array.isArray(productsRes.data)) {
          setProducts(productsRes.data)
          if (!foundCategory && productsRes.data.length > 0 && productsRes.data[0].category) {
            setCategoryInfo(productsRes.data[0].category)
          }
        }
      } catch (error) {
        console.error("Error fetching category data:", error)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchData()
    return () => { isMounted = false }
  }, [categorySlug, hasInitial, initialProducts, initialCategory, initialAllCategories])

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const qCompact = q.replace(/[^a-z0-9]/g, "")
    if (!q) return products
    return products.filter((product) =>
      product.title?.toLowerCase().includes(q) ||
      product.partNumber?.toLowerCase().includes(q) ||
      product.modelNumber?.toLowerCase().includes(q) ||
      product.brandName?.toLowerCase().includes(q) ||
      product.description?.toLowerCase().includes(q) ||
      product.sku?.toLowerCase().includes(q) ||
      (qCompact.length >= 3 && (
        String(product.partNumber || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(qCompact) ||
        String(product.modelNumber || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(qCompact) ||
        String(product.title || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(qCompact)
      )) ||
      (Array.isArray(product.keywords) && product.keywords.some((kw: string) => kw?.toLowerCase().includes(q)))
    )
  }, [products, searchTerm])

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredProducts.slice(start, start + itemsPerPage)
  }, [filteredProducts, currentPage])

  const categoryName = categoryInfo?.name || decodeURIComponent(categorySlug).replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
  const catalogBrands = useMemo(() => Array.from(new Set<string>(
    products.map(p => p.brand?.name || p.brandName).filter(Boolean)
  )).sort(), [products])

  useEffect(() => {
    const q = searchTerm.trim()
    setActivePageContext(
      q
        ? {
            productTitle: q,
            partNumber: /\d/.test(q) ? q : undefined,
            source: 'search',
          }
        : {
            productTitle: categoryName,
            source: 'category',
          }
    )
  }, [searchTerm, categoryName, setActivePageContext])

  const normalizedSlug = String(categoryInfo?.slug || categorySlug).toLowerCase()
  const seoProfile = useMemo(
    () =>
      getCategorySeoProfile(
        {
          name: categoryInfo?.name || categoryName,
          slug: normalizedSlug,
          coreCategory: categoryInfo?.coreCategory,
          description: categoryInfo?.description,
          metaTitle: categoryInfo?.metaTitle,
          metaDescription: categoryInfo?.metaDescription,
          h1Heading: categoryInfo?.h1Heading,
          keywords: categoryInfo?.keywords,
        },
        normalizedSlug
      ),
    [
      categoryInfo?.name,
      categoryName,
      normalizedSlug,
      categoryInfo?.coreCategory,
      categoryInfo?.description,
      categoryInfo?.metaTitle,
      categoryInfo?.metaDescription,
      categoryInfo?.h1Heading,
      categoryInfo?.keywords,
    ]
  )

  const relatedCategories = useMemo(() => {
    const others = allCategories.filter((c) => (c.slug || c._id) !== categorySlug)
    return [...others].sort((a, b) => {
      const aMatch = a.coreCategory === seoProfile.coreCategory ? 1 : 0
      const bMatch = b.coreCategory === seoProfile.coreCategory ? 1 : 0
      if (aMatch !== bMatch) return bMatch - aMatch
      return (b.productCount || 0) - (a.productCount || 0)
    })
  }, [allCategories, categorySlug, seoProfile.coreCategory])

  const enquiryPrompt = `Send the exact ${categoryName.toLowerCase()} manufacturer part number, hardware or firmware suffix, quantity, and delivery port or city. Clear nameplate or label photos help our team verify stock and compatibility faster.`

  if (loading) return <MarineLoader />

  return (
    <main className="min-h-screen pb-16">
      {/* Category Hero Header */}
      <div className="pt-8 sm:pt-10 pb-5 text-center relative overflow-hidden bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.2em] uppercase text-accent mb-2">
            <span>{seoProfile.coreCategory}</span>
            <span aria-hidden="true">·</span>
            <span>29-Day Warranty</span>
          </div>
          <h1 className="font-sans font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-primary uppercase leading-tight mb-3 max-w-4xl mx-auto">
            {seoProfile.h1Heading}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {seoProfile.heroSummary}
          </p>

          {(catalogBrands.length > 0 || seoProfile.popularSeries.length > 0) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto">
              {catalogBrands.slice(0, 4).map((brand) => (
                <Link
                  key={brand}
                  href={`/brand/${encodeURIComponent(brand)}`}
                  className="px-3 py-1 rounded-full bg-white border border-[#E2E8F0] hover:border-[#008C95] text-[11px] font-bold text-[#0B153B] hover:text-[#008C95] transition-colors"
                >
                  {brand}
                </Link>
              ))}
              {seoProfile.popularSeries.slice(0, 3).map((series) => (
                <button
                  key={series}
                  type="button"
                  onClick={() => { setSearchTerm(series); setCurrentPage(1); }}
                  className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E2E8F0] hover:border-[#008C95] text-[11px] font-medium text-muted-foreground hover:text-[#008C95] transition-colors cursor-pointer"
                >
                  {series}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <Breadcrumbs items={[
          { label: 'Products', href: '/products' },
          { label: categoryName, href: `/products/${categorySlug}` },
        ]} />

        {/* Search within category */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E2E8F0] shadow-2xs mt-4 mb-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={`Search within ${categoryName.toLowerCase()}...`}
              className="w-full pl-9 pr-14 py-2 bg-[#FAF8F5]/60 border border-[#E2E8F0] focus:border-[#008C95] focus:bg-white outline-none text-xs font-medium rounded-xl transition-colors"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => { setSearchTerm(""); setCurrentPage(1); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground font-semibold">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} listed in {categoryName}
          </p>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6 min-h-[280px]">
          <AnimatePresence mode="popLayout">
            {currentItems.map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.2) }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
          </div>
        )}

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-10 sm:py-12 border border-dashed border-[#E2E8F0] rounded-2xl bg-white p-6 sm:p-8 mt-2">
            <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase mb-2">
              {searchTerm
                ? `No matching items in ${categoryName} for "${searchTerm}"`
                : `Request Any ${categoryName} Part Number`}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto mb-5">
              Incoming warehouse stock and uncatalogued spares are matched manually by part number. Send your required model or nameplate photo to check ready availability and price.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openQuickEnquiry({
                  productTitle: `${categoryName} Quote Request`,
                  defaultNotes: `Category: ${categoryName}\nRequired Part Number / Model:\nDelivery Location:`,
                })}
                className="px-5 py-2.5 bg-[#008C95] hover:bg-[#007077] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
              >
                Get Price &amp; Photos
              </button>
              <Link href="/products" className="px-5 py-2.5 border border-[#E2E8F0] text-[#0B153B] text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-[#FAF8F5] transition-colors">
                All Products
              </Link>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2 flex-wrap">
            <button
              onClick={() => { setCurrentPage(prev => Math.max(1, prev - 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-[#E2E8F0] text-xs font-bold uppercase rounded-xl hover:bg-[#0B153B] hover:text-white disabled:opacity-30 transition-colors"
            >
              Prev
            </button>
            <div className="flex items-center gap-1 flex-wrap justify-center">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setCurrentPage(i + 1); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className={`w-9 h-9 flex items-center justify-center text-xs font-bold rounded-xl transition-colors ${
                    currentPage === i + 1 ? "bg-[#008C95] text-white" : "border border-[#E2E8F0] hover:bg-muted"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() => { setCurrentPage(prev => Math.min(totalPages, prev + 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-[#E2E8F0] text-xs font-bold uppercase rounded-xl hover:bg-[#0B153B] hover:text-white disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        )}

        {/* Technical Buying Guide & Vessel / Plant Applications */}
        <section className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6" aria-labelledby="buying-guide-heading">
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-2xs min-w-0">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-2">
              <Layers className="w-4 h-4 text-[#0095A8]" />
              <span>Technical Sourcing Guide</span>
            </div>
            <h2 id="buying-guide-heading" className="text-lg sm:text-2xl font-black text-[#061D45] tracking-tight mb-4">
              {categoryName} Buying Guide
            </h2>
            <div className="space-y-3.5 text-xs sm:text-sm text-foreground/85 leading-relaxed">
              {seoProfile.guideParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="font-bold text-[#061D45]">Drop-In Legacy &amp; Obsolete Match</p>
                <p className="text-muted-foreground mt-0.5 leading-snug">Preserve cabinet wiring, racks, and existing controller programs.</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="font-bold text-[#061D45]">Verified Condition &amp; 29-Day Warranty</p>
                <p className="text-muted-foreground mt-0.5 leading-snug">New/Unused, Refurbished, and Used Tested grades with real unit photos.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6 min-w-0">
            <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-2xs">
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-2">
                <Wrench className="w-4 h-4 text-[#0095A8]" />
                <span>Applications</span>
              </div>
              <h3 className="text-base font-black text-[#061D45] mb-3">
                Common Marine &amp; Plant Uses
              </h3>
              <ul className="space-y-2">
                {seoProfile.applications.map((app) => (
                  <li key={app} className="flex items-start gap-2 text-xs sm:text-sm text-foreground/85 leading-snug">
                    <CheckCircle2 className="w-4 h-4 text-[#008C95] shrink-0 mt-0.5" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-2xs">
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-2">
                <Cpu className="w-4 h-4 text-[#0095A8]" />
                <span>Manufacturers &amp; Series</span>
              </div>
              <h3 className="text-base font-black text-[#061D45] mb-3">
                Supported Brands &amp; Families
              </h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {catalogBrands.map((brand) => (
                  <Link
                    key={brand}
                    href={`/brand/${encodeURIComponent(brand)}`}
                    className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#008C95] text-xs font-bold text-[#0B153B] hover:text-[#008C95] transition-colors"
                  >
                    {brand}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {seoProfile.popularSeries.map((series) => (
                  <button
                    key={series}
                    type="button"
                    onClick={() => { setSearchTerm(series); setCurrentPage(1); window.scrollTo({ top: 220, behavior: 'smooth' }); }}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] hover:border-[#008C95] text-[11px] font-medium text-muted-foreground hover:text-[#008C95] transition-colors cursor-pointer"
                  >
                    {series}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Specification Verification Checklist Table */}
        <section className="mt-8 bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-2xs" aria-labelledby="checklist-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-1">
                Pre-Order Compatibility Check
              </p>
              <h2 id="checklist-heading" className="text-lg sm:text-xl font-black text-[#061D45]">
                Before You Order: {categoryName} Verification Checklist
              </h2>
            </div>
            <span className="text-xs font-semibold text-muted-foreground">
              29-day functional warranty on supplied units
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                  <th className="py-3 px-4 font-extrabold text-[#061D45] uppercase tracking-wider text-[11px] w-1/3">
                    Specification Parameter
                  </th>
                  <th className="py-3 px-4 font-extrabold text-[#061D45] uppercase tracking-wider text-[11px]">
                    What to Verify Before Ordering
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {seoProfile.checklist.map((row) => (
                  <tr key={row.parameter} className="hover:bg-[#FAF8F5]/60 transition-colors">
                    <td className="py-3 px-4 font-bold text-[#0B153B] align-top">
                      {row.parameter}
                    </td>
                    <td className="py-3 px-4 text-foreground/85 leading-relaxed align-top">
                      {row.whatToVerify}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Category enquiry guidance */}
        <div className="mt-8 p-6 sm:p-8 bg-gradient-to-br from-[#F8FAFC] to-[#EDF6FC] border border-[#CBD5E1] rounded-3xl shadow-sm">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#0095A8]" />
              <span>NEED A PART NUMBER CHECK?</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#061D45] uppercase tracking-tight mb-3">
              Ask about a {categoryName} requirement
            </h2>
            <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed mb-4">
              {enquiryPrompt}
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#061D45]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0095A8]" /> 29-day warranty included
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#0095A8]" /> Dispatch from Bhavnagar, Gujarat worldwide
              </span>
              <button
                type="button"
                onClick={() => openQuickEnquiry({
                  productTitle: `${categoryName} Enquiry`,
                  defaultNotes: `Category: ${categoryName}\nRequired Part Number / Model:\nDelivery Location:`,
                })}
                className="inline-flex items-center gap-1.5 text-[#0095A8] hover:underline cursor-pointer"
              >
                <FileText className="w-4 h-4" /> Send Enquiry &rarr;
              </button>
            </div>
          </div>
        </div>

        <section className="mt-10 max-w-4xl" aria-labelledby="category-faq-heading">
          <h2 id="category-faq-heading" className="text-lg sm:text-xl font-black text-[#061D45] mb-4">
            Common Questions About {categoryName}
          </h2>
          <div className="space-y-3">
            {seoProfile.faqs.map((item) => (
              <details key={item.question} className="group rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
                <summary className="cursor-pointer list-none pr-6 text-sm font-bold text-[#0B153B] marker:hidden">{item.question}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: seoProfile.faqs.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }).replace(/</g, '\\u003c') }} />
        </section>

        {/* Crawlable Part Number Index for Multi-Page Categories */}
        {products.length > itemsPerPage && (
          <section className="mt-10 bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-2xs" aria-labelledby="all-category-parts-heading">
            <h2 id="all-category-parts-heading" className="text-sm sm:text-base font-black text-[#061D45] uppercase tracking-wider mb-3">
              Complete {categoryName} Part List ({products.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2 text-xs">
              {products.map((item) => (
                <Link
                  key={`dir-${item._id}`}
                  href={`/product/${item.slug || item._id}`}
                  className="py-1 text-[#0B153B] hover:text-[#008C95] hover:underline truncate border-b border-[#F1F5F9]"
                >
                  {item.title}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related Equipment Categories */}
        {relatedCategories.length > 0 && (
          <div className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider">
                Related Equipment Categories
              </h2>
              <div className="flex items-center gap-4 text-xs font-bold">
                <Link href="/brands" className="text-[#008C95] hover:underline">
                  All Supported Brands
                </Link>
                <Link href="/products" className="text-[#008C95] hover:underline">
                  Browse Full Catalog
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {relatedCategories
                .slice(0, 12)
                .map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/products/${cat.slug || cat._id}`}
                    className="flex items-center justify-between p-3.5 bg-white border border-[#E2E8F0] hover:border-[#008C95] rounded-2xl transition-colors group shadow-2xs min-w-0"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B153B] group-hover:text-[#008C95] transition-colors truncate">
                      {cat.name}
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-[#008C95] shrink-0 transition-colors" />
                  </Link>
                ))}
            </div>
          </div>
        )}

        <p className="mt-8 text-[11px] text-muted-foreground leading-relaxed max-w-4xl">
          Tawwakal Marine &amp; Automation is an independent stockist and exporter of new unused, refurbished, and used tested marine and industrial automation hardware based in Bhavnagar near Alang, Gujarat, India. Manufacturer names, series codes, and trademarks are referenced strictly for part identification and system compatibility.
        </p>
      </div>
    </main>
  )
}
