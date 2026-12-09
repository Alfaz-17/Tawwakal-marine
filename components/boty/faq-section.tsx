"use client"

import { useState } from "react"
import { ChevronDown, HelpCircle, ArrowRight } from "lucide-react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import TawakkalBackground from "@/components/TawakkalBackground"

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const faqs = [
    {
      q: "How can I verify product condition and labels before buying?",
      a: "Every listing clearly states its supplied condition—whether New / Unused, New Open-Box, or Refurbished / Tested where documented. Prior to order confirmation, we share unedited chassis and nameplate photos so your engineering team can verify exact model codes and revisions."
    },
    {
      q: "How can I search for products by exact part number?",
      a: "Enter your manufacturer model or part number (such as RCU-502, RTB-420, RHUB-200-5, 6ES7315-2EH14-0AB0, or ACS800) into our search bar. If you need unlisted inventory or bulk quantities, submit an RFQ directly with our stockist team."
    },
    {
      q: "Do you sell both individual spare parts and bulk lots?",
      a: "Yes. Tawwakal Marine & Automation supplies both single-piece emergency spares for vessels and factories as well as multi-unit or full-lot wholesale orders across marine and industrial automation hardware."
    },
    {
      q: "How does worldwide shipping from Gujarat, India work?",
      a: "We coordinate international express courier (DHL, FedEx) and buyer-nominated air freight forwarding from Bhavnagar / Gujarat, India to major maritime ports and industrial hubs worldwide. Estimated dispatch lead time is confirmed per item on your formal quotation."
    },
    {
      q: "Do you supply legacy or obsolete automation modules?",
      a: "Yes. We stock hard-to-find and legacy Kongsberg modules, Watch Cabin Unit displays, HP A3600 network switches, intrinsic safety isolators, PLCs, HMIs, and drives in clearly stated condition."
    },
    {
      q: "What commercial and inspection terms apply?",
      a: "Any applicable return, inspection, or warranty coverage depends on the item's supplied condition and is confirmed clearly in writing on your formal quotation before payment."
    }
  ]

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.a
      }
    }))
  }

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section className="ta-section py-8 sm:py-20 border-b border-[#CBD5E1]" id="faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* Reusable Tawakkal Soft Marine Background */}
      <TawakkalBackground variant="soft" />

      <div className="ta-content relative z-10 max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-8">
          <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-1.5 sm:mb-2">
            <HelpCircle className="w-3.5 h-3.5 text-[#0095A8]" />
            <span>COMMON QUESTIONS &amp; ANSWERS</span>
          </div>
          
          <h2 className="font-sans font-black text-xl sm:text-3xl lg:text-4xl text-[#061D45] uppercase tracking-tight">
            FREQUENTLY ASKED QUESTIONS
          </h2>
        </div>

        {/* Accordion List */}
        <div className="space-y-2.5 sm:space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx

            return (
              <div 
                key={idx}
                className="rounded-xl sm:rounded-2xl bg-white border border-[#CBD5E1] shadow-[0_3px_12px_rgba(6,29,69,0.04)] overflow-hidden transition-all duration-200 hover:border-[#0095A8]"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full py-3 px-3.5 sm:py-5 sm:px-6 text-left flex items-center justify-between gap-3 group cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-sans text-[11.5px] sm:text-sm font-bold text-[#061D45] group-hover:text-[#0095A8] transition-colors leading-tight">
                    {faq.q}
                  </span>
                  <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#EDF6FC] border border-[#CBD5E1] flex items-center justify-center text-[#061D45] shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 bg-[#0095A8] text-white border-transparent" : ""}`}>
                    <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-3.5 pb-3.5 pt-1 sm:px-6 sm:pb-5 text-[11px] sm:text-sm text-muted-foreground leading-relaxed border-t border-[#F1F5F9]">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>

        {/* Support Link */}
        <div className="mt-5 sm:mt-8 text-center text-[11px] sm:text-xs text-muted-foreground">
          <span>Still have questions about a specific part? </span>
          <Link href="/contact" className="font-bold text-[#0095A8] hover:underline uppercase tracking-wider inline-flex items-center gap-1">
            <span>Talk to Our Team</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

      </div>
    </section>
  )
}
