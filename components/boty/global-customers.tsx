"use client"

import { ShieldCheck, Globe, Camera, Layers, CheckCircle2 } from "lucide-react"
import { motion } from "framer-motion"
import TawakkalBackground from "@/components/TawakkalBackground"

export function GlobalCustomers() {
  const highlights = [
    { value: "Gujarat, IN", label: "Active Dispatch & Inspection Hub", icon: Globe },
    { value: "1 pc to Bulk", label: "Single Spares & Whole-Lot RFQs", icon: Layers },
    { value: "Live Photos", label: "Nameplate & Label Check Pre-Order", icon: Camera },
    { value: "Direct RFQ", label: "Online & Email B2B Quotation Desk", icon: ShieldCheck }
  ]

  const assurances = [
    {
      title: "Transparent Condition Labeling",
      role: "New / Unused · Open-Box · Tested Stock",
      company: "Condition Clearly Stated Per Listing",
      comment: "Every listing states its exact supplied condition upfront—including New / Unused stockist inventory and inspected spares—without blanket unverified claims.",
    },
    {
      title: "Pre-Purchase Part & Label Inspection",
      role: "Visual Verification Before Dispatch",
      company: "Unedited Chassis & Nameplate Photos",
      comment: "Technical superintendents and buyers can request close-up photographs of model labels, connectors, hardware revisions, and packaging prior to purchase commitment.",
    },
    {
      title: "Flexible Single & Bulk Procurement",
      role: "Urgent Vessel Spares to Full Lots",
      company: "Worldwide Courier & Forwarder Support",
      comment: "We coordinate pricing for urgent single-unit emergency replacements as well as multi-unit or full-batch acquisitions, supporting global air courier and freight forwarders.",
    }
  ]

  return (
    <section className="ta-section py-8 sm:py-20 border-b border-[#CBD5E1]" id="procurement-standards">
      {/* Reusable Tawakkal Light Marine Background */}
      <TawakkalBackground variant="light" />

      <div className="ta-content max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-4 sm:mb-8">
          <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-1.5 sm:mb-2">
            <span>DIRECT STOCKIST &amp; SUPPLIER STANDARDS</span>
          </div>
          
          <h2 className="font-sans font-black text-xl sm:text-3xl lg:text-4xl tracking-tight text-[#061D45] uppercase">
            STOCKIST VERIFICATION &amp; PRE-ORDER TRANSPARENCY
          </h2>
        </div>

        {/* 4 Highlight Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-10">
          {highlights.map((s, idx) => {
            const Icon = s.icon
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="ta-card p-3 sm:p-5 text-center bg-white/90 border border-[#0095A8]/15 rounded-xl sm:rounded-2xl"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0095A8]/10 flex items-center justify-center text-[#0095A8] mx-auto mb-1.5 sm:mb-2">
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="text-lg sm:text-2xl lg:text-3xl font-black text-[#061D45] tracking-tight mb-0.5">
                  {s.value}
                </div>
                <div className="text-[8.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-500 leading-tight">
                  {s.label}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* 3 Verification Assurances */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-5">
          {assurances.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className="ta-card p-4 sm:p-5 flex flex-col justify-between bg-white/95 border border-[#0095A8]/15 rounded-xl sm:rounded-2xl shadow-xs"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#061D45] mb-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0095A8] shrink-0" />
                  <span>{item.title}</span>
                </div>

                <p className="text-[11px] sm:text-xs text-slate-700 leading-relaxed mb-3 sm:mb-4">
                  {item.comment}
                </p>
              </div>

              <div className="pt-2 sm:pt-3 border-t border-slate-100">
                <div className="text-[10px] text-[#0095A8] font-semibold truncate">{item.role}</div>
                <div className="text-[9.5px] text-slate-500 truncate">{item.company}</div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
