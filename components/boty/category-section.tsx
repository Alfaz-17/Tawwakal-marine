"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Cpu, Anchor, Layers, Pause, Play } from "lucide-react"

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
  const [isPaused, setIsPaused] = useState(false)

  const hasCountMap = Object.keys(categoryCounts).length > 0

  const activeCategories = useMemo(() => {
    const base = hasCountMap
      ? initialCategories.filter((c) => c._id && (categoryCounts[String(c._id)] || 0) > 0)
      : initialCategories
    return [...base].sort((a, b) => {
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

  // Repeat base items enough times so a single marquee half exceeds wide desktop viewports cleanly
  const repeatCount = displayList.length > 0 ? Math.max(2, Math.ceil(8 / displayList.length)) : 1

  const halfTrackItems = useMemo(() => {
    if (displayList.length === 0) return []
    const items: Array<{ category: CategoryItem; repeatIndex: number }> = []
    for (let r = 0; r < repeatCount; r++) {
      for (const category of displayList) {
        items.push({ category, repeatIndex: r })
      }
    }
    return items
  }, [displayList, repeatCount])

  const renderCategoryCard = (
    cat: CategoryItem,
    key: string,
    isClone: boolean
  ) => {
    const catUrl = `/products/${cat.slug || cat._id}`
    const imgSrc = resolveCategoryImage(cat.image)
    return (
      <div
        key={key}
        aria-hidden={isClone ? "true" : undefined}
        className={`w-[220px] sm:w-[270px] lg:w-[300px] shrink-0 pr-4 sm:pr-6 ${isClone ? "motion-reduce:hidden" : ""}`}
      >
        <Link
          href={catUrl}
          tabIndex={isClone ? -1 : undefined}
          className="group flex flex-col h-full bg-white border border-[#CBD5E1] hover:border-[#008C95] rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200"
        >
          <div className="w-full h-40 sm:h-52 lg:h-56 bg-white border-b border-[#E2E8F0] p-5 sm:p-8 flex items-center justify-center overflow-hidden">
            <div className="relative w-28 h-28 sm:w-40 sm:h-40">
              <Image
                src={imgSrc}
                alt={isClone ? "" : `${cat.name} automation spare parts`}
                fill
                sizes="(max-width: 640px) 220px, 300px"
                className="object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>
          <div className="flex-1 px-4 py-4 sm:px-5 sm:py-5 flex items-center justify-center text-center bg-white">
            <h3 className="font-sans text-sm sm:text-lg font-black text-[#0B153B] group-hover:text-[#008C95] uppercase tracking-tight line-clamp-2 leading-snug transition-colors">
              {cat.name}
            </h3>
          </div>
        </Link>
      </div>
    )
  }

  return (
    <section className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#CBD5E1]" id="categories">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
              Browse by Type
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight">
              Browse Parts by Category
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
                  onClick={() => setSelectedSector(sector.id)}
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
      </div>

      {/* Horizontal Auto-Scrolling Active Categories Marquee */}
      {displayList.length > 0 ? (
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden motion-reduce:overflow-x-auto no-scrollbar py-1">
            {/* Subtle edge fade masks on desktop */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#F8FAFC] to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#F8FAFC] to-transparent z-10"
            />

            <div
              className="animate-marquee-categories items-stretch"
              data-paused={isPaused ? "true" : "false"}
              style={{
                animationDuration: `${Math.max(48, Math.round(halfTrackItems.length * 4.5))}s`,
              }}
            >
              {/* Half A */}
              <div className="flex shrink-0 items-stretch">
                {halfTrackItems.map(({ category, repeatIndex }, idx) =>
                  renderCategoryCard(
                    category,
                    `cat-a-${repeatIndex}-${category._id || category.slug || idx}`,
                    repeatIndex > 0
                  )
                )}
              </div>

              {/* Half B (Seamless Infinite Loop) */}
              <div
                aria-hidden="true"
                className="flex shrink-0 items-stretch motion-reduce:hidden"
              >
                {halfTrackItems.map(({ category, repeatIndex }, idx) =>
                  renderCategoryCard(
                    category,
                    `cat-b-${repeatIndex}-${category._id || category.slug || idx}`,
                    true
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#CBD5E1] rounded-2xl p-8 text-center">
            <p className="text-xs sm:text-sm text-[#475569] mb-4">
              No active categories with uploaded product photos under this sector yet.
            </p>
            <button
              type="button"
              onClick={() => setSelectedSector("All")}
              className="px-4 py-2 rounded-xl bg-[#0B153B] hover:bg-[#008C95] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Show All Sectors
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex flex-wrap items-center justify-center gap-3">
        {displayList.length > 0 && (
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? "Resume category auto-scroll" : "Pause category auto-scroll"}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#008C95] text-xs font-bold uppercase tracking-wider text-[#0B153B] transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-[#008C95]" /> : <Pause className="w-3.5 h-3.5 text-[#008C95]" />}
            <span>{isPaused ? "Resume Scroll" : "Pause Scroll"}</span>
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
    </section>
  )
}
