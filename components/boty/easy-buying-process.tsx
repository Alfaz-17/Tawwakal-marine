"use client"

import { Search, ShieldCheck, FileText, Plane, ArrowRight } from "lucide-react"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"

export function EasyBuyingProcess() {
  const { openQuickEnquiry } = useQuickEnquiry()

  const steps = [
    {
      step: "01",
      title: "Send Your Requirement",
      desc: "Share your required part number, manufacturer, model code, or nameplate details via Quick Enquiry or email.",
      icon: Search
    },
    {
      step: "02",
      title: "Verify Stock & Condition",
      desc: "Our stockist team checks part numbers, warehouse availability, and condition details accurately.",
      icon: ShieldCheck
    },
    {
      step: "03",
      title: "Photos & Quotation",
      desc: "Receive clear condition disclosures, live unit/nameplate photographs where stocked, and commercial RFQ terms.",
      icon: FileText
    },
    {
      step: "04",
      title: "Supply & Dispatch",
      desc: "Upon order confirmation, equipment is packed in protective export crating and coordinated for global delivery.",
      icon: Plane
    }
  ]

  return (
    <section id="buying-process" className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#CBD5E1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
            Transparent Procurement Workflow
          </div>
          <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight">
            How Our Stockist Supply Process Works
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
            From part-number identification to photo confirmation and international dispatch in 4 clear steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {steps.map((st) => {
            const Icon = st.icon
            return (
              <div
                key={st.step}
                className="rounded-xl bg-white border border-[#CBD5E1] hover:border-[#008C95] p-5 shadow-2xs transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-black px-2.5 py-1 rounded-md bg-[#0B153B] text-white">
                      {st.step}
                    </span>
                    <div className="w-10 h-10 rounded-lg bg-[#008C95]/10 text-[#008C95] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-sans text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-tight mb-2 leading-snug">
                    {st.title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {st.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E2E8F0] text-[10px] font-bold uppercase tracking-wider text-[#008C95]">
                  Step {st.step} of 04
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => openQuickEnquiry()}
            className="rounded-xl bg-[#008C95] hover:bg-[#0B153B] text-white px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Start Quick Enquiry</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  )
}
