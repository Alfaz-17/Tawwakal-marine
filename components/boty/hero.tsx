"use client"

import Link from "next/link"
import Image from "next/image"
import { ShieldCheck, Globe, Layers, Camera, ArrowRight, FileText } from "lucide-react"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"

export function Hero() {
  const { openQuickEnquiry } = useQuickEnquiry()

  const trustPoints = [
    { label: "Marine & Industrial Supply", icon: Layers },
    { label: "Direct Warehouse Stock", icon: ShieldCheck },
    { label: "Live Nameplate Photos", icon: Camera },
    { label: "Worldwide Dispatch Support", icon: Globe },
  ]

  return (
    <section className="relative w-full overflow-hidden bg-white border-b border-[#CBD5E1] min-h-[calc(100svh-6rem)] sm:min-h-[calc(100dvh-7rem)] flex items-center py-10 sm:py-14 lg:py-16">
      {/* Background Hero Graphic */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/hero-marine.webp"
          alt="Marine vessel control systems and industrial automation hardware supplied by Tawwakal Marine & Automation"
          fill
          priority
          quality={84}
          sizes="100vw"
          className="object-cover object-[75%_center] sm:object-right lg:object-center select-none"
        />
        <div
          className="absolute inset-y-0 left-0 w-full sm:w-[70%] md:w-[60%] lg:w-[52%] bg-gradient-to-r from-white/95 via-white/85 to-transparent z-10 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* Foreground Executive Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col justify-center">
        <div className="w-full md:max-w-xl lg:max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold tracking-[0.18em] text-[#008C95] uppercase mb-2.5 bg-[#008C95]/10 px-3 py-1 rounded-md border border-[#008C95]/20">
            <span>Marine &amp; Industrial Automation Stockist &amp; Supplier</span>
          </div>

          <h1 className="font-sans font-black text-2xl sm:text-4xl lg:text-[42px] text-[#0B153B] uppercase leading-[1.12] tracking-tight mb-3">
            Global Stockist &amp; Supplier of{" "}
            <span className="text-[#008C95]">Marine &amp; Industrial Automation Parts</span>
          </h1>

          <div className="w-12 h-1 bg-[#008C95] rounded-full mb-3.5" aria-hidden="true" />

          <p className="text-xs sm:text-sm text-[#1E293B] max-w-xl leading-relaxed mb-5 font-medium">
            Direct stockist in Bhavnagar near Alang, Gujarat, India supplying new, unused, and surplus marine automation systems, ship spare parts, PLCs, HMIs, VFDs, PCBs, and navigation electronics to vessel operators and industrial plants worldwide.
          </p>

          {/* Primary Conversion Actions */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <button
              type="button"
              onClick={() => openQuickEnquiry()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#008C95] hover:bg-[#061D45] text-white px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Quick Enquiry</span>
            </button>

            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F1F5F9] text-[#0B153B] border border-[#CBD5E1] hover:border-[#008C95] px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-2xs"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>

          {/* Truthful Capabilities Strip */}
          <div className="pt-4 border-t border-[#CBD5E1] grid grid-cols-2 sm:grid-cols-4 gap-3">
            {trustPoints.map((pt) => {
              const Icon = pt.icon
              return (
                <div key={pt.label} className="flex items-center gap-2 text-left">
                  <div className="w-7 h-7 rounded-lg bg-[#0B153B]/5 border border-[#CBD5E1] flex items-center justify-center text-[#008C95] shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-bold text-[#0B153B] leading-tight">
                    {pt.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
