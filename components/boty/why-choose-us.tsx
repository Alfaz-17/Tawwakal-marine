"use client"

import React from "react"
import { ShieldCheck, Compass, Clock, Globe, FileSearch, CheckCircle2 } from "lucide-react"

export function WhyChooseUs() {
  const capabilities = [
    {
      title: "Marine & Industrial Stockist",
      desc: "Direct warehouse stock and supply support across ship automation, bridge electronics, drives, and PLC modules.",
      icon: Compass,
      tag: "Direct Stock"
    },
    {
      title: "Hard-to-Find & Obsolete Spares",
      desc: "In-stock legacy Kongsberg, Honeywell, Siemens, ABB, and industrial modules ready for urgent dispatch.",
      icon: FileSearch,
      tag: "Obsolete Parts"
    },
    {
      title: "Product Identification Support",
      desc: "Cross-checking part numbers, revision codes, and equipment nameplates to minimize specification mismatches.",
      icon: ShieldCheck,
      tag: "Nameplate Match"
    },
    {
      title: "Verified Warehouse Inventory",
      desc: "Supplying physical stock held in Gujarat, India with transparent condition labels on every listing.",
      icon: CheckCircle2,
      tag: "Verified Stock"
    },
    {
      title: "Responsive RFQ Handling",
      desc: "Simple company + contact enquiry submission with clear condition and availability feedback on every request.",
      icon: Clock,
      tag: "Fast B2B RFQ"
    },
    {
      title: "International Supply Coordination",
      desc: "Shock-proof export packing and worldwide air courier coordination (DHL, FedEx) to shipyards and plants.",
      icon: Globe,
      tag: "Global Dispatch"
    }
  ]

  return (
    <section className="py-12 sm:py-16 bg-[#0B153B] text-white border-b border-white/10" id="why-us">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#00C4D4] mb-1.5">
            Stockist Standards
          </div>
          <h2 className="font-sans font-black text-2xl sm:text-3xl text-white uppercase tracking-tight">
            Why Procurement Teams Work With Tawwakal
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-white/75 max-w-xl mx-auto leading-relaxed">
            Clear condition disclosure, direct stockist availability, and practical technical verification.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {capabilities.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-5 rounded-xl bg-white/5 border border-white/15 hover:border-[#00C4D4] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div className="w-10 h-10 rounded-lg bg-[#008C95]/20 border border-[#00C4D4]/30 text-[#00C4D4] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#00C4D4] bg-[#008C95]/15 px-2.5 py-1 rounded-md border border-[#00C4D4]/25">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="font-sans text-sm sm:text-base font-bold text-white uppercase tracking-tight mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
