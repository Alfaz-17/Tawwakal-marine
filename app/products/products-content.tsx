"use client"

import { useState, useEffect, useMemo, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { Search, SlidersHorizontal, X, FileText, Cpu, Anchor, Layers, Loader2 } from "lucide-react"
import api from "@/lib/api"
import { MarineLoader } from "@/components/common/marine-loader"
import { ProductGridSkeleton } from "@/components/common/catalog-skeleton"
import { motion, AnimatePresence } from "framer-motion"
import { ProductCard } from "@/components/product-card"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"
import Breadcrumbs from "@/components/seo/breadcrumbs"

interface ProductsContentProps {
  initialProducts?: any[]
  initialCategories?: any[]
  initialTotalCount?: number
}

function ProductsUrlSync({
  onSync,
}: {
  onSync: (params: { category: string; division: string; q: string; condition: string; availability: string; sort: string }) => void
}) {
  const searchParams = useSearchParams()
  const categoryFromUrl = searchParams.get('category') || "all"
  const divisionFromUrl = searchParams.get('division') || "all"
  const qFromUrl = searchParams.get('q') || ""
  const conditionFromUrl = searchParams.get('condition') || "all"
  const availabilityFromUrl = searchParams.get('availability') || "all"
  const sortFromUrl = searchParams.get('sort') === 'newest' ? 'newest' : 'featured'

  useEffect(() => {
    onSync({
      category: categoryFromUrl,
      division: divisionFromUrl,
      q: qFromUrl,
      condition: conditionFromUrl,
      availability: availabilityFromUrl,
      sort: sortFromUrl,
    })
  }, [categoryFromUrl, divisionFromUrl, qFromUrl, conditionFromUrl, availabilityFromUrl, sortFromUrl, onSync])

  return null
}

function normalizeSearchToken(value?: string): string {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "")
}

export default function ProductsContent({ initialProducts, initialCategories, initialTotalCount }: ProductsContentProps) {
  const { openQuickEnquiry, setActivePageContext } = useQuickEnquiry()
  const router = useRouter()
  const pathname = usePathname()

  const hasInitialProducts = Array.isArray(initialProducts)
  const hasInitialCategories = Array.isArray(initialCategories)

  const [products, setProducts] = useState<any[]>(initialProducts || [])
  const [categories, setCategories] = useState<any[]>(initialCategories || [])
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedDivision, setSelectedDivision] = useState("all")
  const [selectedCondition, setSelectedCondition] = useState("all")
  const [selectedAvailability, setSelectedAvailability] = useState("all")
  const [selectedSort, setSelectedSort] = useState("featured")
  const [loading, setLoading] = useState(!(hasInitialProducts && hasInitialCategories))
  const [allLoaded, setAllLoaded] = useState(
    !hasInitialProducts || (typeof initialTotalCount === 'number' && (initialProducts?.length || 0) >= initialTotalCount)
  )
  const [loadingFullCatalog, setLoadingFullCatalog] = useState(false)
  const [serverSearchResults, setServerSearchResults] = useState<any[] | null>(null)
  const [serverSearchTotal, setServerSearchTotal] = useState<number | null>(null)
  const [searchingServer, setSearchingServer] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showAllCategories, setShowAllCategories] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 24

  const handleUrlSync = useMemo(
    () => (next: { category: string; division: string; q: string; condition: string; availability: string; sort: string }) => {
      setSelectedCategory(next.category)
      setSelectedDivision(next.division)
      setSearchTerm(next.q)
      setDebouncedSearch(next.q)
      setSelectedCondition(next.condition)
      setSelectedAvailability(next.availability)
      setSelectedSort(next.sort)
      setCurrentPage(1)
    },
    []
  )

  useEffect(() => {
    const trimmed = searchTerm.trim()
    if (trimmed === debouncedSearch.trim()) return
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
    }, trimmed ? 220 : 0)
    return () => clearTimeout(timer)
  }, [searchTerm, debouncedSearch])

  const updateUrlParam = (updates: Record<string, string | null>) => {
    const rawSearch = typeof window !== "undefined" ? window.location.search : ""
    const params = new URLSearchParams(rawSearch)
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "all") {
        params.delete(key)
      } else {
        params.set(key, val)
      }
    }
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const handleCategoryChange = (slugOrId: string) => {
    setSelectedCategory(slugOrId)
    setCurrentPage(1)
    updateUrlParam({ category: slugOrId })
  }

  const handleDivisionChange = (division: string) => {
    setSelectedDivision(division)
    setCurrentPage(1)
    updateUrlParam({ division })
  }

  useEffect(() => {
    if (hasInitialProducts && hasInitialCategories) {
      setLoading(false)
      return
    }
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          api.get("/products"),
          api.get("/categories")
        ])
        if (Array.isArray(productsRes.data)) setProducts(productsRes.data)
        if (Array.isArray(categoriesRes.data)) setCategories(categoriesRes.data)
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [hasInitialProducts, hasInitialCategories])

  const hasActiveServerFilters =
    Boolean(debouncedSearch.trim()) ||
    selectedCategory !== "all" ||
    selectedDivision !== "all" ||
    selectedCondition !== "all" ||
    selectedAvailability !== "all" ||
    selectedSort === "newest"

  useEffect(() => {
    if (allLoaded || !hasInitialProducts) return
    if (!hasActiveServerFilters) {
      setServerSearchResults(null)
      setServerSearchTotal(null)
      setSearchingServer(false)
      return
    }

    let cancelled = false
    setSearchingServer(true)

    const params: Record<string, string | number> = { limit: 500 }
    if (debouncedSearch.trim()) params.q = debouncedSearch.trim()
    if (selectedCategory !== "all") params.category = selectedCategory
    if (selectedDivision !== "all") params.division = selectedDivision
    if (selectedCondition !== "all") params.condition = selectedCondition
    if (selectedAvailability !== "all") params.availability = selectedAvailability
    if (selectedSort === "newest") params.sort = "newest"

    api
      .get("/products", { params })
      .then((res) => {
        if (cancelled) return
        if (Array.isArray(res.data)) {
          setServerSearchResults(res.data)
          const rawHeader = res.headers?.["x-total-count"]
          const parsedHeader = rawHeader ? parseInt(String(rawHeader), 10) : NaN
          setServerSearchTotal(Number.isFinite(parsedHeader) ? parsedHeader : res.data.length)
        }
      })
      .catch((error) => {
        console.error("Error searching products:", error)
      })
      .finally(() => {
        if (!cancelled) setSearchingServer(false)
      })

    return () => {
      cancelled = true
    }
  }, [allLoaded, hasInitialProducts, hasActiveServerFilters, debouncedSearch, selectedCategory, selectedDivision, selectedCondition, selectedAvailability, selectedSort])

  useEffect(() => {
    if (allLoaded || loadingFullCatalog || !hasInitialProducts) return
    if (hasActiveServerFilters || currentPage <= 3) return

    let cancelled = false
    setLoadingFullCatalog(true)
    api
      .get("/products")
      .then((res) => {
        if (!cancelled && Array.isArray(res.data)) {
          setProducts(res.data)
          setAllLoaded(true)
        }
      })
      .catch((error) => {
        console.error("Error loading remaining products:", error)
      })
      .finally(() => {
        if (!cancelled) setLoadingFullCatalog(false)
      })

    return () => {
      cancelled = true
    }
  }, [allLoaded, loadingFullCatalog, hasInitialProducts, hasActiveServerFilters, currentPage])

  const sourceProducts = !allLoaded && hasActiveServerFilters && Array.isArray(serverSearchResults)
    ? serverSearchResults
    : products

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const qCompact = normalizeSearchToken(q)
    const categoryObj = selectedCategory !== "all"
      ? categories.find(c => c.slug === selectedCategory || c._id === selectedCategory)
      : null
    const targetCategoryId = categoryObj ? categoryObj._id : selectedCategory

    return sourceProducts.filter((product) => {
      const matchesSearch = !q ||
        product.title?.toLowerCase().includes(q) ||
        product.partNumber?.toLowerCase().includes(q) ||
        product.modelNumber?.toLowerCase().includes(q) ||
        product.sku?.toLowerCase().includes(q) ||
        product.brandName?.toLowerCase().includes(q) ||
        product.brand?.name?.toLowerCase().includes(q) ||
        product.description?.toLowerCase().includes(q) ||
        (qCompact.length >= 3 && (
          normalizeSearchToken(product.partNumber).includes(qCompact) ||
          normalizeSearchToken(product.modelNumber).includes(qCompact) ||
          normalizeSearchToken(product.sku).includes(qCompact) ||
          normalizeSearchToken(product.title).includes(qCompact)
        )) ||
        (Array.isArray(product.keywords) && product.keywords.some((kw: string) => kw?.toLowerCase().includes(q)))

      const matchesCategory =
        selectedCategory === "all" ||
        product.category?._id === targetCategoryId ||
        product.category === targetCategoryId ||
        product.category?.slug === selectedCategory ||
        product.category?.name?.toLowerCase() === selectedCategory.toLowerCase()

      const prodDiv = product.division || "both"
      const catDiv = product.category?.division
      const matchesDivision =
        selectedDivision === "all" ||
        (selectedDivision === "both"
          ? prodDiv === "both" ||
            catDiv === "both" ||
            product.coreCategory === "Marine & Industrial Automation" ||
            product.category?.coreCategory === "Marine & Industrial Automation"
          : prodDiv === selectedDivision ||
            prodDiv === "both" ||
            catDiv === selectedDivision ||
            catDiv === "both")

      const matchesCondition =
        selectedCondition === "all" ||
        (selectedCondition === "new"
          ? ["new-unused", "new", "brand-new-sealed", "new-open-box"].includes(product.condition)
          : product.condition === selectedCondition)

      const matchesAvailability =
        selectedAvailability === "all" ||
        (product.availability || "in-stock") === selectedAvailability

      return matchesSearch && matchesCategory && matchesDivision && matchesCondition && matchesAvailability
    })
  }, [sourceProducts, searchTerm, selectedCategory, selectedDivision, selectedCondition, selectedAvailability, categories])

  const sortedProducts = useMemo(() => {
    if (selectedSort !== "newest") return filteredProducts
    return [...filteredProducts].sort((a, b) => {
      const aTime = new Date(a?.createdAt || 0).getTime()
      const bTime = new Date(b?.createdAt || 0).getTime()
      return bTime - aTime
    })
  }, [filteredProducts, selectedSort])

  const isFiltering =
    Boolean(searchTerm.trim()) ||
    selectedCategory !== "all" ||
    selectedDivision !== "all" ||
    selectedCondition !== "all" ||
    selectedAvailability !== "all" ||
    selectedSort === "newest"
  const isWaitingForSearchDebounce = !allLoaded && searchTerm.trim() !== debouncedSearch.trim()
  const isLoadingResults = searchingServer || loadingFullCatalog || isWaitingForSearchDebounce
  const effectiveTotalCount =
    !isFiltering && !allLoaded && typeof initialTotalCount === "number"
      ? Math.max(initialTotalCount, sortedProducts.length)
      : !allLoaded && hasActiveServerFilters && typeof serverSearchTotal === "number"
        ? Math.max(serverSearchTotal, sortedProducts.length)
        : sortedProducts.length
  const totalPages = Math.ceil(effectiveTotalCount / itemsPerPage)
  const currentItems = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    return sortedProducts.slice(indexOfFirstItem, indexOfLastItem)
  }, [sortedProducts, currentPage])

  useEffect(() => {
    const q = searchTerm.trim()
    if (q) {
      setActivePageContext({
        productTitle: q,
        partNumber: /\d/.test(q) ? q : undefined,
        source: 'search',
      })
      return
    }
    if (selectedCategory !== "all") {
      const catObj = categories.find(c => c.slug === selectedCategory || c._id === selectedCategory)
      const catLabel = catObj?.name || decodeURIComponent(selectedCategory).replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      setActivePageContext({
        productTitle: catLabel,
        source: 'category',
      })
      return
    }
    setActivePageContext(null)
  }, [searchTerm, selectedCategory, categories, setActivePageContext])

  if (loading) return <MarineLoader />

  const pageHeading =
    selectedDivision === "industrial-automation"
      ? "INDUSTRIAL AUTOMATION PARTS"
      : selectedDivision === "marine-automation"
        ? "MARINE AUTOMATION & SHIP SPARES"
        : selectedDivision === "both"
          ? "MARINE & INDUSTRIAL AUTOMATION PARTS"
          : "EQUIPMENT & PARTS INVENTORY"

  return (
    <main className="min-h-screen pb-20">
      <Suspense fallback={null}>
        <ProductsUrlSync onSync={handleUrlSync} />
      </Suspense>
      {/* Page Hero Header */}
      <div className="pt-8 sm:pt-10 pb-4 text-center relative overflow-hidden bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.2em] uppercase text-accent mb-2">
            <span>All Available Parts</span>
          </div>
          <h1 className="font-sans font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-primary uppercase leading-tight mb-2 max-w-4xl mx-auto">
            {pageHeading}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Search marine and industrial spare parts below. Click any item to see specs and request price and photos.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
        <Breadcrumbs items={[{ label: 'Products', href: '/products' }]} />

        {/* Sector Division Quick Switcher */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            onClick={() => handleDivisionChange("all")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              selectedDivision === "all"
                ? "bg-[#061D45] text-white shadow-xs"
                : "bg-white border border-border text-[#061D45]/75 hover:border-[#0095A8]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Sectors</span>
          </button>
          <button
            onClick={() => handleDivisionChange("industrial-automation")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              selectedDivision === "industrial-automation"
                ? "bg-[#0095A8] text-white shadow-xs"
                : "bg-white border border-border text-[#061D45]/75 hover:border-[#0095A8]"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Industrial Automation</span>
          </button>
          <button
            onClick={() => handleDivisionChange("marine-automation")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              selectedDivision === "marine-automation"
                ? "bg-[#0095A8] text-white shadow-xs"
                : "bg-white border border-border text-[#061D45]/75 hover:border-[#0095A8]"
            }`}
          >
            <Anchor className="w-3.5 h-3.5" />
            <span>Marine Automation</span>
          </button>
          <button
            onClick={() => handleDivisionChange("both")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              selectedDivision === "both"
                ? "bg-[#0095A8] text-white shadow-xs"
                : "bg-white border border-border text-[#061D45]/75 hover:border-[#0095A8]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Marine &amp; Industrial</span>
          </button>
        </div>

        {/* Search and Filters Bar */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-border shadow-2xs mb-6 flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:max-w-md">
            {isLoadingResults ? (
              <Loader2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#008C95] animate-spin" />
            ) : (
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            )}
            <input
              type="text"
              placeholder="Search by part number, model, brand, or name..."
              className="w-full pl-10 pr-16 py-2.5 bg-muted/30 border border-border focus:border-accent outline-hidden text-xs sm:text-sm font-medium rounded-xl transition-colors"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => { setSearchTerm(""); setDebouncedSearch(""); updateUrlParam({ q: null }); }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs font-semibold cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Desktop Condition & Availability Filters + Categories */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
            <select
              value={selectedCondition}
              onChange={(e) => {
                const val = e.target.value
                setSelectedCondition(val)
                setCurrentPage(1)
                updateUrlParam({ condition: val })
              }}
              aria-label="Filter by condition"
              className="px-3 py-2 bg-[#F8FAFC] border border-border rounded-xl text-xs font-semibold text-[#0B153B] outline-hidden focus:border-[#008C95]"
            >
              <option value="all">All Conditions</option>
              <option value="new">New / Unused / Sealed</option>
              <option value="refurbished-tested">Refurbished &amp; Tested</option>
              <option value="used-tested">Used / Tested</option>
            </select>

            <select
              value={selectedAvailability}
              onChange={(e) => {
                const val = e.target.value
                setSelectedAvailability(val)
                setCurrentPage(1)
                updateUrlParam({ availability: val })
              }}
              aria-label="Filter by availability"
              className="px-3 py-2 bg-[#F8FAFC] border border-border rounded-xl text-xs font-semibold text-[#0B153B] outline-hidden focus:border-[#008C95]"
            >
              <option value="all">All Availability</option>
              <option value="in-stock">In Stock</option>
              <option value="on-demand">Available on Order</option>
            </select>

            <select
              value={selectedSort}
              onChange={(e) => {
                const val = e.target.value === "newest" ? "newest" : "featured"
                setSelectedSort(val)
                setCurrentPage(1)
                updateUrlParam({ sort: val === "newest" ? "newest" : null })
              }}
              aria-label="Sort inventory"
              className="px-3 py-2 bg-[#F8FAFC] border border-border rounded-xl text-xs font-semibold text-[#0B153B] outline-hidden focus:border-[#008C95]"
            >
              <option value="featured">Featured First</option>
              <option value="newest">Newest Added</option>
            </select>
          </div>
        </div>

        {/* Desktop Categories Filter Chips */}
        <div className="hidden lg:flex items-center gap-2 flex-wrap mb-6">
          <button
            onClick={() => handleCategoryChange("all")}
            className={`px-3.5 py-1.5 uppercase text-[11px] tracking-wider font-bold rounded-full transition-all ${
              selectedCategory === "all"
                ? "bg-primary text-white shadow-sm"
                : "bg-white border border-border text-foreground/80 hover:border-[#008C95]"
            }`}
          >
            All Categories
          </button>
          {(showAllCategories ? categories : categories.slice(0, 8)).map((cat) => (
            <button
              key={cat._id}
              onClick={() => handleCategoryChange(cat.slug || cat._id)}
              className={`px-3.5 py-1.5 uppercase text-[11px] tracking-wider font-bold rounded-full transition-all ${
                selectedCategory === (cat.slug || cat._id)
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white border border-border text-foreground/80 hover:border-[#008C95]"
              }`}
            >
              {cat.name}
            </button>
          ))}
          {categories.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllCategories((prev) => !prev)}
              className="px-3.5 py-1.5 uppercase text-[11px] tracking-wider font-bold rounded-full border border-border text-[#008C95] bg-white hover:bg-muted/40 transition-all"
            >
              {showAllCategories ? "Show Fewer" : `+${categories.length - 8} More`}
            </button>
          )}
        </div>

        {/* Mobile Filter Button */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setShowFilters(true)}
            className="w-full py-2.5 px-4 bg-white border border-border flex items-center justify-center gap-2 uppercase text-xs tracking-wider font-bold rounded-xl text-[#0B153B]"
          >
            <SlidersHorizontal className="w-4 h-4 text-accent" /> Filter Categories
          </button>
        </div>

        {/* Results Counter */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            {isLoadingResults && <Loader2 className="w-3.5 h-3.5 text-[#008C95] animate-spin shrink-0" />}
            <span>
              {isLoadingResults
                ? searchTerm.trim()
                  ? `Searching inventory for "${searchTerm.trim()}"...`
                  : "Loading matching equipment..."
                : (
                    <>
                      Showing <strong>{effectiveTotalCount}</strong> equipment records
                    </>
                  )}
            </span>
          </span>
          {(selectedCategory !== "all" || selectedDivision !== "all" || selectedCondition !== "all" || selectedAvailability !== "all" || searchTerm) && (
            <button
              onClick={() => {
                setSearchTerm("")
                setDebouncedSearch("")
                setSelectedCategory("all")
                setSelectedDivision("all")
                setSelectedCondition("all")
                setSelectedAvailability("all")
                updateUrlParam({ category: null, division: null, condition: null, availability: null, q: null })
              }}
              className="text-accent hover:underline font-semibold"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Product Grid or Friendly Loading Skeleton */}
        {isLoadingResults && currentItems.length === 0 ? (
          <ProductGridSkeleton count={8} />
        ) : currentItems.length > 0 ? (
          <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6 min-h-[280px] transition-opacity ${isLoadingResults ? "opacity-65" : "opacity-100"}`}>
            <AnimatePresence mode="popLayout">
              {currentItems.map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2) }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : null}

        {/* Empty State */}
        {!isLoadingResults && filteredProducts.length === 0 && (
          <div className="text-center py-20 border border-dashed border-border rounded-2xl bg-white p-8">
            <h3 className="text-base font-bold text-[#0B153B] uppercase mb-2">No Matching Products Found</h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mb-6">
              If your required part number is not visible in the online catalog yet, contact our sales desk directly to check unlisted warehouse stock.
            </p>
            <button
              type="button"
              onClick={() => openQuickEnquiry({
                productTitle: searchTerm ? `Unlisted Part Enquiry: ${searchTerm}` : "Spare Part Availability Enquiry",
                partNumber: searchTerm || undefined,
              })}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#008C95] hover:bg-[#061D45] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Send Enquiry</span>
            </button>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-16 flex items-center justify-center gap-2 flex-wrap">
            <button
              onClick={() => { setCurrentPage(prev => Math.max(1, prev - 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-border text-xs font-bold uppercase rounded hover:bg-[#0B153B] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current transition-colors"
            >
              Prev
            </button>

            <div className="flex items-center gap-1 flex-wrap justify-center">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setCurrentPage(i + 1); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className={`w-9 h-9 flex items-center justify-center text-xs font-bold rounded transition-colors ${
                    currentPage === i + 1 ? "bg-accent text-white" : "border border-border hover:bg-muted"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => { setCurrentPage(prev => Math.min(totalPages, prev + 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-border text-xs font-bold uppercase rounded hover:bg-[#0B153B] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Mobile Drawer Filter Overlay */}
      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFilters(false)}
              className="fixed inset-0 bg-[#0B153B]/70 z-50"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="fixed right-0 top-0 h-full w-[280px] bg-white z-50 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex justify-between items-center mb-6 pb-3 border-b border-border">
                  <h3 className="text-sm font-bold uppercase text-[#0B153B]">Filter Categories</h3>
                  <button onClick={() => setShowFilters(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
                </div>
                <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-1">
                  <button
                    onClick={() => { handleCategoryChange("all"); setShowFilters(false); }}
                    className={`w-full text-left py-2 px-3 uppercase text-xs tracking-wider font-bold rounded ${selectedCategory === "all" ? "bg-[#0B153B] text-white" : "hover:bg-muted"}`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      onClick={() => { handleCategoryChange(cat.slug || cat._id); setShowFilters(false); }}
                      className={`w-full text-left py-2 px-3 uppercase text-xs tracking-wider font-bold rounded ${(selectedCategory === cat.slug || selectedCategory === cat._id) ? "bg-accent text-white" : "hover:bg-muted"}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <button
                  onClick={() => setShowFilters(false)}
                  className="w-full py-2.5 bg-accent text-white text-xs font-bold uppercase tracking-wider rounded"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Crawlable Category Directory Links for Search Engines */}
      {categories.length > 0 && (
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-12 pt-8 border-t border-border">
          <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-4">
            Browse All Stocked Categories ({categories.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
            {categories.map((cat) => (
              <Link
                key={`cat-dir-${cat._id}`}
                href={`/products/${cat.slug || cat._id}`}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#008C95] text-[#0B153B] hover:text-[#008C95] font-semibold transition-colors"
              >
                <span className="truncate">{cat.name}</span>
                {typeof cat.productCount === 'number' && cat.productCount > 0 && (
                  <span className="text-[10px] font-bold text-slate-400 shrink-0">{cat.productCount}</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Sourcing Guide / Bottom Informational Section */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-24 pt-12 border-t border-border">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="p-6 bg-white rounded border border-border">
            <h3 className="text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2">Direct Stockist Verification</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Every industrial and marine automation module is matched by part number, nameplate photo, and condition disclosure prior to quotation and dispatch from Gujarat, India.
            </p>
          </div>
          <div className="p-6 bg-[#0B153B] text-white rounded">
            <h3 className="text-base font-bold uppercase tracking-wider mb-2 text-white">Quotation Process</h3>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              All listed equipment is available via quick B2B enquiry. Submit your company name and contact info on any product card to receive availability, unit photos, and dispatch timelines.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
