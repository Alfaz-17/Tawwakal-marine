import React from "react"

export function ProductCardSkeleton() {
  return (
    <div className="bg-white border border-[#CBD5E1] rounded-2xl overflow-hidden flex flex-col animate-pulse">
      <div className="aspect-[4/3] w-full bg-[#F1F5F9]" />
      <div className="p-3 sm:p-4 space-y-2.5 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="h-3 w-16 bg-[#E2E8F0] rounded-full" />
            <div className="h-4 w-20 bg-[#E2E8F0] rounded-full" />
          </div>
          <div className="h-4 w-full bg-[#E2E8F0] rounded" />
          <div className="h-4 w-3/4 bg-[#E2E8F0] rounded" />
          <div className="h-3 w-1/2 bg-[#F1F5F9] rounded" />
        </div>
        <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
          <div className="h-8 w-full bg-[#E2E8F0] rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6"
      role="status"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  )
}

export function CatalogPageSkeleton() {
  return (
    <main className="min-h-screen pb-16" aria-busy="true" aria-label="Loading equipment inventory">
      <div className="pt-8 sm:pt-10 pb-5 text-center bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 animate-pulse">
          <div className="h-3 w-40 bg-[#E2E8F0] rounded-full mx-auto" />
          <div className="h-8 sm:h-10 w-3/4 max-w-xl bg-[#E2E8F0] rounded-xl mx-auto" />
          <div className="h-4 w-2/3 max-w-md bg-[#F1F5F9] rounded mx-auto" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 space-y-6">
        <div className="flex flex-wrap items-center gap-2 animate-pulse">
          <div className="h-8 w-28 bg-[#E2E8F0] rounded-full" />
          <div className="h-8 w-40 bg-[#F1F5F9] rounded-full" />
          <div className="h-8 w-36 bg-[#F1F5F9] rounded-full" />
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E2E8F0] flex flex-col md:flex-row gap-3 items-center justify-between animate-pulse">
          <div className="h-10 w-full md:max-w-md bg-[#F1F5F9] rounded-xl" />
          <div className="flex gap-2 w-full md:w-auto justify-end">
            <div className="h-9 w-36 bg-[#F1F5F9] rounded-xl" />
            <div className="h-9 w-36 bg-[#F1F5F9] rounded-xl" />
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-[#008C95]">
          <span className="inline-block w-3.5 h-3.5 border-2 border-[#008C95]/30 border-t-[#008C95] rounded-full animate-spin" />
          <span>Loading marine &amp; industrial automation inventory...</span>
        </div>

        <ProductGridSkeleton count={8} />
      </div>
    </main>
  )
}

export function ProductDetailSkeleton() {
  return (
    <main className="min-h-screen pb-16 pt-6" aria-busy="true" aria-label="Loading product details">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse">
        <div className="h-4 w-56 bg-[#E2E8F0] rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-[#E2E8F0] rounded-3xl p-5 sm:p-8">
          <div className="lg:col-span-5 aspect-square bg-[#F1F5F9] rounded-2xl" />
          <div className="lg:col-span-7 space-y-4">
            <div className="flex gap-2">
              <div className="h-5 w-24 bg-[#E2E8F0] rounded-full" />
              <div className="h-5 w-28 bg-[#F1F5F9] rounded-full" />
            </div>
            <div className="h-8 w-5/6 bg-[#E2E8F0] rounded-lg" />
            <div className="h-8 w-1/2 bg-[#F1F5F9] rounded-lg" />
            <div className="h-24 w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-44 bg-[#008C95]/30 rounded-xl" />
              <div className="h-11 w-36 bg-[#E2E8F0] rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
