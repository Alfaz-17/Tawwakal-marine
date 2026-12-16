"use client"

import { useState, useEffect, useMemo } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Search, ChevronRight, ShieldCheck, Globe, FileText } from "lucide-react"
import api from "@/lib/api"
import { MarineLoader } from "@/components/common/marine-loader"
import { motion, AnimatePresence } from "framer-motion"
import { ProductCard } from "@/components/product-card"
import Breadcrumbs from "@/components/seo/breadcrumbs"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"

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
  const { openQuickEnquiry } = useQuickEnquiry()
  const params = useParams()
  const categorySlug = params.category as string

  const hasInitial = Array.isArray(initialProducts) && Array.isArray(initialAllCategories)
  const [products, setProducts] = useState<any[]>(initialProducts || [])
  const [categoryInfo, setCategoryInfo] = useState<any>(initialCategory || null)
  const [allCategories, setAllCategories] = useState<any[]>(initialAllCategories || [])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(!hasInitial)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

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

  if (loading) return <MarineLoader />

  return (
    <main className="min-h-screen pb-16">
      {/* Category Hero Header */}
      <div className="pt-8 sm:pt-10 pb-4 text-center relative overflow-hidden bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.2em] uppercase text-accent mb-2">
            <span>Category Scope</span>
          </div>
          <h1 className="font-sans font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-primary uppercase leading-tight mb-2 max-w-4xl mx-auto">
            {categoryName}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {categoryInfo?.description || `Explore equipment and spare parts for ${categoryName.toLowerCase()}. Send a quick enquiry for availability and global delivery terms.`}
          </p>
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
              className="w-full pl-9 pr-3.5 py-2 bg-[#FAF8F5]/60 border border-[#E2E8F0] focus:border-[#008C95] focus:bg-white outline-none text-xs font-medium rounded-xl transition-colors"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <p className="text-xs text-muted-foreground font-semibold">
            {filteredProducts.length} items available in {categoryName}
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6 min-h-[350px]">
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

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16 border border-dashed border-[#E2E8F0] rounded-2xl bg-white p-6 sm:p-8 mt-6">
            <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase mb-2">
              No Specific Items Found in {categoryName}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mb-5">
              Check our incoming warehouse stock or send your required model or part number directly to our team.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openQuickEnquiry({
                  productTitle: `${categoryName} Enquiry`,
                  defaultNotes: `Category: ${categoryName}\nRequired Part Number / Model:\nDelivery Location:`,
                })}
                className="px-5 py-2.5 bg-[#008C95] hover:bg-[#007077] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
              >
                Send Quick Enquiry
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

        {/* Clean Stockist Info Banner */}
        <div className="mt-12 p-6 sm:p-8 bg-gradient-to-br from-[#F8FAFC] to-[#EDF6FC] border border-[#CBD5E1] rounded-3xl shadow-sm">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#0095A8]" />
              <span>AUTOMATION STOCKIST &amp; SUPPLIER</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#061D45] uppercase tracking-tight mb-3">
              {categoryName} Stockist — Worldwide B2B Supply
            </h2>
            <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed mb-4">
              <strong>Tawwakal Marine &amp; Automation</strong> stocks and supplies <strong>{categoryName}</strong> automation and ship spare parts for vessels, ship managers, and industrial plants worldwide.
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#061D45]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0095A8]" /> Pre-Dispatch Photo &amp; Part Verification
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#0095A8]" /> Worldwide Air Courier Support
              </span>
              <button
                type="button"
                onClick={() => openQuickEnquiry({
                  productTitle: `${categoryName} Enquiry`,
                  defaultNotes: `Category: ${categoryName}\nRequired Part Number / Model:\nDelivery Location:`,
                })}
                className="inline-flex items-center gap-1.5 text-[#0095A8] hover:underline cursor-pointer"
              >
                <FileText className="w-4 h-4" /> Send Quick Enquiry &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* Other Categories Links */}
        {allCategories.length > 1 && (
          <div className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-4">
              Other Equipment Categories
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {allCategories
                .filter(c => (c.slug || c._id) !== categorySlug)
                .slice(0, 8)
                .map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/products/${cat.slug || cat._id}`}
                    className="flex items-center justify-between p-3.5 bg-white border border-[#E2E8F0] hover:border-[#008C95] rounded-2xl transition-colors group shadow-2xs"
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
      </div>
    </main>
  )
}
