"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowUpRight, Cpu, Anchor, Layers } from "lucide-react"
import api from "@/lib/api"
import { ProductCard } from "@/components/product-card"

export function ProductGrid({ initialProducts, totalProductsCount }: { initialProducts?: any[]; totalProductsCount?: number }) {
  const hasInitial = Array.isArray(initialProducts) && initialProducts.length > 0
  const [products, setProducts] = useState<any[]>(hasInitial ? initialProducts.slice(0, 8) : [])
  const [loading, setLoading] = useState(!hasInitial)
  const [activeTab, setActiveTab] = useState<"all" | "industrial" | "marine">("all")

  useEffect(() => {
    if (activeTab === "all" && hasInitial) {
      setProducts(initialProducts.slice(0, 8))
      setLoading(false)
      return
    }

    let isMounted = true
    const fetchProducts = async () => {
      setLoading(true)
      try {
        let endpoint = "/products?limit=8"
        if (activeTab === "industrial") endpoint += "&division=industrial-automation"
        if (activeTab === "marine") endpoint += "&division=marine-automation"

        const prodRes = await api.get(endpoint)
        if (isMounted && Array.isArray(prodRes.data)) {
          setProducts(prodRes.data.slice(0, 8))
        }
      } catch (err) {
        console.error("Error fetching homepage products:", err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchProducts()
    return () => { isMounted = false }
  }, [activeTab, hasInitial, initialProducts])

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#CBD5E1]" id="featured">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
              Catalogue Highlights
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight">
              Featured Spares &amp; Equipment
            </h2>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] gap-1 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === "all"
                  ? "bg-[#0B153B] text-white"
                  : "text-[#475569] hover:text-[#0B153B]"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Spares</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("industrial")}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === "industrial"
                  ? "bg-[#008C95] text-white"
                  : "text-[#475569] hover:text-[#008C95]"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Industrial</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("marine")}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === "marine"
                  ? "bg-[#008C95] text-white"
                  : "text-[#475569] hover:text-[#008C95]"
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              <span>Marine Spares</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-64 rounded-xl bg-[#F8FAFC] animate-pulse border border-[#E2E8F0]" />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-[#F8FAFC] rounded-xl border border-[#CBD5E1] p-6 max-w-md mx-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-4">No parts currently listed under this sector.</p>
            <Link
              href="/products"
              className="rounded-xl bg-[#0B153B] text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#008C95] transition-colors inline-block"
            >
              Browse Full Catalog
            </Link>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/products"
            className="rounded-xl bg-[#0B153B] hover:bg-[#008C95] text-white px-6 py-3 text-xs font-bold tracking-wider uppercase transition-colors inline-flex items-center gap-2"
          >
            <span>{totalProductsCount && totalProductsCount > 0 ? `Explore All ${totalProductsCount} Listings` : 'Explore Full Catalog'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
