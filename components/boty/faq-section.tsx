"use client"

import { useState } from "react"
import { ChevronDown, HelpCircle, ArrowRight } from "lucide-react"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const { openQuickEnquiry } = useQuickEnquiry()

  const faqs = [
    {
      q: "How can I request a marine or industrial spare-part quotation?",
      a: "Click Quick Enquiry on any product card, header button, or product detail page. Enter your Company Name and Email or Phone Number—the product and part number are automatically pasted for our team."
    },
    {
      q: "Do you stock discontinued marine automation parts?",
      a: "Yes. Tawwakal Marine & Automation stocks and supplies legacy and hard-to-find marine automation spares including Kongsberg modules, engine monitoring components, navigation electronics, Watch Cabin Units, and older PLC/VFD hardware."
    },
    {
      q: "Can I submit an RFQ using only a part number?",
      a: "Yes. Click any Quick Enquiry button or enter your exact part number into our catalog search box, add your Company Name and Email or Phone, and our team will confirm warehouse availability and share unit photos."
    },
    {
      q: "Do you supply ABB, Siemens, and Kongsberg marine & industrial automation parts?",
      a: "Yes. As an independent B2B stockist and supplier, we supply ABB, Siemens, Kongsberg, Danfoss, Allen-Bradley, Schneider Electric, Furuno, and Sperry Marine components."
    },
    {
      q: "What condition categories do you supply?",
      a: "Each listing states its specific supplied condition—such as New / Unused, Brand New (Sealed), New Open-Box, Refurbished & Tested, or Used / Tested—without blanket unverified claims."
    },
    {
      q: "How can I verify product condition and labels before purchasing?",
      a: "Prior to confirming your order, you can request unedited chassis and nameplate photographs showing exact part numbers, revisions, and physical condition."
    },
    {
      q: "Can you arrange international courier shipping?",
      a: "Yes. We export worldwide from Bhavnagar, Gujarat, India using international air couriers (DHL, FedEx) and buyer-nominated freight forwarders to ports and industrial sites."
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
    <section className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#CBD5E1]" id="faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Buyer Information</span>
          </div>
          <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={idx}
                className="rounded-xl bg-white border border-[#CBD5E1] hover:border-[#008C95] transition-colors overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full py-3.5 px-4 sm:px-5 text-left flex items-center justify-between gap-3 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-sans text-xs sm:text-sm font-bold text-[#0B153B] leading-snug">
                    {faq.q}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isOpen ? "bg-[#008C95] text-white" : "bg-[#F1F5F9] text-[#0B153B]"
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 sm:px-5 text-xs sm:text-sm text-[#475569] leading-relaxed border-t border-[#E2E8F0]">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-7 text-center text-xs text-[#475569]">
          <span>Need help identifying a part or checking availability? </span>
          <button
            type="button"
            onClick={() => openQuickEnquiry()}
            className="font-bold text-[#008C95] hover:underline uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Open Quick Enquiry</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </section>
  )
}
