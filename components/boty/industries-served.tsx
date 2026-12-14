"use client"

import React from "react"
import Image from "next/image"
import { Ship, Factory, Fuel, Anchor, Zap, Wrench, ArrowRight } from "lucide-react"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"

export function IndustriesServed() {
  const { openQuickEnquiry } = useQuickEnquiry()

  const industries = [
    {
      title: "Commercial Shipping",
      desc: "Container ships, tankers, and cargo vessels requiring marine propulsion, engine-room, and safety automation spares.",
      icon: Ship,
      image: "/global-fleet-new.png",
      tag: "Ship Fleets"
    },
    {
      title: "Offshore & Marine",
      desc: "Offshore vessels and energy installations using ruggedized instrumentation, valves, and intrinsically safe electronics.",
      icon: Fuel,
      image: "/categories-bg.jpg",
      tag: "Offshore Supply"
    },
    {
      title: "Shipyards & Drydocks",
      desc: "Turnaround replacement hardware, bridge consoles, and electrical control panels during planned dockings.",
      icon: Anchor,
      image: "/real-marine-ecr.webp",
      tag: "Drydock Support"
    },
    {
      title: "Marine Engineering",
      desc: "Technical workshops and superintendents ordering model-matched replacement boards, detectors, and sensors.",
      icon: Wrench,
      image: "/real-warehouse-racks.webp",
      tag: "Marine Workshops"
    },
    {
      title: "Industrial Manufacturing",
      desc: "Continuous-process factories running Siemens, ABB, Allen-Bradley, and Danfoss PLCs, HMIs, and VFD drives.",
      icon: Factory,
      image: "/industrial-electronics-new.png",
      tag: "Factory Plants"
    },
    {
      title: "System Integrators & Panel Builders",
      desc: "System integrators, switchgear builders, and maintenance contractors procuring spares and legacy units from stock.",
      icon: Zap,
      image: "/real-pallet-storage.webp",
      tag: "Panel Builders"
    }
  ]

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#CBD5E1]" id="industries">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
            Sector Focus
          </div>
          <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight">
            Industries We Supply
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
            Supporting maritime and industrial engineering teams with part identification and international dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {industries.map((ind) => {
            const Icon = ind.icon
            return (
              <div
                key={ind.title}
                className="group flex flex-col bg-white rounded-xl border border-[#CBD5E1] hover:border-[#008C95] hover:shadow-md transition-all overflow-hidden"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F1F5F9]">
                  <Image
                    src={ind.image}
                    alt={`${ind.title} automation spares`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B153B]/80 via-[#0B153B]/20 to-transparent" />
                  <div className="absolute top-3 left-3 w-9 h-9 rounded-lg bg-white text-[#008C95] flex items-center justify-center shadow-xs">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h3 className="text-sm font-black uppercase tracking-tight">{ind.title}</h3>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                  <p className="text-xs text-[#334155] leading-relaxed">
                    {ind.desc}
                  </p>
                  <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#008C95]">
                      {ind.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => openQuickEnquiry({
                        productTitle: `${ind.title} Spare Part Enquiry`,
                        defaultNotes: `Industry: ${ind.title}\nRequired Part Number / Equipment:\nDelivery Port / Location:`,
                      })}
                      className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#0B153B] hover:text-[#008C95] transition-colors cursor-pointer"
                    >
                      <span>Quick Enquiry</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
