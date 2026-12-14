"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Cpu, Anchor, Layers } from "lucide-react"

interface CategoryItem {
  _id?: string
  name: string
  slug?: string
  coreCategory?: string
  description?: string
  image?: string
}

const CORE_SECTORS = [
  { id: "All", label: "All Sectors", icon: Layers },
  { id: "Marine Automation", label: "Marine", icon: Anchor },
  { id: "Industrial Automation", label: "Industrial", icon: Cpu },
  { id: "Marine & Industrial Automation", label: "Marine & Industrial", icon: Layers },
]

function resolveCategoryImage(image?: string): string {
  if (!image) return "/categories/plc-systems.webp"
  if (image.startsWith("/categories/")) {
    return image.replace(/\.png$/i, ".webp")
  }
  return image
}

export function CategorySection({
  initialCategories = [],
  categoryCounts = {},
}: {
  initialCategories?: CategoryItem[]
  categoryCounts?: Record<string, number>
}) {
  const [selectedSector, setSelectedSector] = useState("All")
  const [showAll, setShowAll] = useState(false)

  const hasCountMap = Object.keys(categoryCounts).length > 0

  const activeCategories = useMemo(() => {
    const base = hasCountMap
      ? initialCategories.filter((c) => c._id && (categoryCounts[String(c._id)] || 0) > 0)
      : initialCategories
    return base.sort((a, b) => {
      const countA = a._id ? categoryCounts[String(a._id)] || 0 : 0
      const countB = b._id ? categoryCounts[String(b._id)] || 0 : 0
      return countB - countA
    })
  }, [initialCategories, categoryCounts, hasCountMap])

  const displayList = useMemo(() => {
    if (selectedSector === "All") return activeCategories
    if (selectedSector === "Marine & Industrial Automation") {
      return activeCategories.filter((c) => c.coreCategory === "Marine & Industrial Automation")
    }
    return activeCategories.filter(
      (c) => c.coreCategory === selectedSector || c.coreCategory === "Marine & Industrial Automation"
    )
  }, [activeCategories, selectedSector])

  const visibleList = showAll ? displayList : displayList.slice(0, 6)

  return (
    <section className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#CBD5E1]" id="categories">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
              Catalogue Taxonomy
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight">
              Product Categories
            </h2>
          </div>

          {/* Sector Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white border border-[#CBD5E1] shadow-2xs">
            {CORE_SECTORS.map((sector) => {
              const Icon = sector.icon
              const isSelected = selectedSector === sector.id
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => {
                    setSelectedSector(sector.id)
                    setShowAll(false)
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-[#0B153B] text-white"
                      : "text-[#475569] hover:text-[#0B153B] hover:bg-[#F1F5F9]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#008C95]" />
                  <span>{sector.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Large 2-Column Category Grid (Image & Title Only) */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {visibleList.map((cat) => {
            const catUrl = `/products/${cat.slug || cat._id}`
            const imgSrc = resolveCategoryImage(cat.image)
            return (
              <Link
                key={cat._id || cat.slug || cat.name}
                href={catUrl}
                className="group flex flex-col bg-white border border-[#CBD5E1] hover:border-[#008C95] rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200"
              >
                <div className="w-full h-40 sm:h-60 md:h-72 bg-white border-b border-[#E2E8F0] p-5 sm:p-10 flex items-center justify-center overflow-hidden">
                  <div className="relative w-28 h-28 sm:w-44 sm:h-44 md:w-52 md:h-52">
                    <Image
                      src={imgSrc}
                      alt={`${cat.name} automation spare parts`}
                      fill
                      sizes="(max-width: 768px) 45vw, 320px"
                      className="object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="flex-1 px-3.5 py-4 sm:px-6 sm:py-6 flex items-center justify-center text-center bg-white">
                  <h3 className="font-sans text-sm sm:text-xl font-black text-[#0B153B] group-hover:text-[#008C95] uppercase tracking-tight line-clamp-2 leading-snug transition-colors">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {displayList.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-5 py-2.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#008C95] text-xs font-bold uppercase tracking-wider text-[#0B153B] transition-colors cursor-pointer"
            >
              {showAll ? "Show Fewer Categories" : `View All ${displayList.length} Active Categories`}
            </button>
          )}
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B153B] hover:bg-[#008C95] text-white text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}
