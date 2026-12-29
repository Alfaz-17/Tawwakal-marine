"use client"

import React, { createContext, useCallback, useContext, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { MessageSquarePlus, X, Building2, Phone, Mail } from "lucide-react"
import { OrderForm } from "@/components/order-form"
import { WelcomeEnquiryPopup } from "@/components/welcome-enquiry-popup"
import { extractProductHintFromLocation, type ActivePageProductContext } from "@/lib/welcome-popup"

export interface QuickEnquiryPayload {
  productId?: string
  productTitle?: string
  partNumber?: string
  modelNumber?: string
  brandName?: string
  conditionLabel?: string
  availabilityLabel?: string
  defaultCondition?: string
  defaultNotes?: string
  heading?: string
  subtitle?: string
}

interface QuickEnquiryContextValue {
  openQuickEnquiry: (payload?: QuickEnquiryPayload) => void
  closeQuickEnquiry: () => void
  activePageContext: ActivePageProductContext | null
  setActivePageContext: (ctx: ActivePageProductContext | null) => void
}

const QuickEnquiryContext = createContext<QuickEnquiryContextValue>({
  openQuickEnquiry: () => {},
  closeQuickEnquiry: () => {},
  activePageContext: null,
  setActivePageContext: () => {},
})

export function useQuickEnquiry() {
  return useContext(QuickEnquiryContext)
}

export function QuickEnquiryProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const currentPath = pathname || ""
  const [payload, setPayload] = useState<QuickEnquiryPayload | null>(null)
  const [contextEntry, setContextEntry] = useState<{
    pathname: string
    ctx: ActivePageProductContext | null
  }>({ pathname: currentPath, ctx: null })
  const [welcomeHandledSignal, setWelcomeHandledSignal] = useState(0)

  const isOpen = payload !== null
  const isAdmin = pathname?.startsWith("/admin")
  const hideFloating = isAdmin || pathname === "/contact" || pathname?.startsWith("/product/") || isOpen

  const activePageContext = contextEntry.pathname === currentPath ? contextEntry.ctx : null

  const setActivePageContext = useCallback(
    (ctx: ActivePageProductContext | null) => {
      setContextEntry({ pathname: currentPath, ctx })
    },
    [currentPath]
  )

  const closeQuickEnquiry = useCallback(() => {
    setPayload(null)
  }, [])

  const openQuickEnquiry = useCallback(
    (nextPayload?: QuickEnquiryPayload) => {
      setWelcomeHandledSignal((s) => s + 1)
      if (nextPayload && Object.keys(nextPayload).length > 0) {
        setPayload(nextPayload)
        return
      }
      const fallbackHint =
        activePageContext ||
        (typeof window !== "undefined"
          ? extractProductHintFromLocation(currentPath, window.location.search)
          : null)
      if (fallbackHint) {
        setPayload({
          productId: fallbackHint.productId,
          productTitle: fallbackHint.productTitle,
          partNumber: fallbackHint.partNumber,
          modelNumber: fallbackHint.modelNumber,
          brandName: fallbackHint.brandName,
          conditionLabel: fallbackHint.conditionLabel,
        })
        return
      }
      setPayload({})
    },
    [activePageContext, currentPath]
  )

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickEnquiry()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOpen, closeQuickEnquiry])

  const handleFloatingClick = () => {
    if (pathname?.startsWith("/product/")) {
      const rfqEl = document.getElementById("rfq-form")
      if (rfqEl) {
        rfqEl.scrollIntoView({ behavior: "smooth", block: "start" })
        window.setTimeout(() => {
          document.getElementById("rfq-company-name")?.focus()
        }, 300)
        return
      }
    }
    openQuickEnquiry()
  }

  return (
    <QuickEnquiryContext.Provider
      value={{
        openQuickEnquiry,
        closeQuickEnquiry,
        activePageContext,
        setActivePageContext,
      }}
    >
      {children}

      {!hideFloating && (
        <button
          type="button"
          onClick={handleFloatingClick}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#008C95] hover:bg-[#0B153B] text-white px-4 py-2.5 sm:py-3 text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer border border-white/25"
          aria-label="Send Enquiry"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span>Send Enquiry</span>
        </button>
      )}

      <WelcomeEnquiryPopup
        activePageContext={activePageContext}
        isExternalModalOpen={isOpen}
        handledSignal={welcomeHandledSignal}
      />

      <AnimatePresence>
        {isOpen && !isAdmin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-[#0B153B]/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={closeQuickEnquiry}
          >
            <motion.div
              initial={{ scale: 0.98, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.98, opacity: 0, y: 16 }}
              transition={{ duration: 0.16 }}
              className="bg-white w-full sm:max-w-[460px] max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-3xl border border-[#CBD5E1] shadow-2xl relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-enquiry-modal-title"
            >
              {/* Dark Navy Header matching reference modal */}
              <div className="bg-[#0B153B] text-white px-5 sm:px-6 pt-5 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#94A3B8]">
                    Quick Request Quote
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {(payload?.availabilityLabel || payload?.conditionLabel) && (
                      <span className="inline-flex items-center rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {payload?.availabilityLabel || payload?.conditionLabel}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={closeQuickEnquiry}
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                      aria-label="Close quick enquiry dialog"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h2
                  id="quick-enquiry-modal-title"
                  className="mt-2 font-sans text-base sm:text-lg font-black text-white uppercase tracking-tight leading-snug break-words"
                >
                  {payload?.productTitle || payload?.heading || "Request Equipment Quotation"}
                </h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {payload?.productTitle
                    ? `${payload?.brandName ? `${payload.brandName} · ` : ""}Fill 3 quick fields below — product name is saved automatically.`
                    : payload?.subtitle || "Fill 3 quick fields below — tell us what marine or automation part you need."}
                </p>
              </div>

              <div className="p-5 sm:p-6 bg-white">
                <OrderForm
                  key={`${payload?.productId || ""}-${payload?.productTitle || ""}-${payload?.partNumber || ""}`}
                  mode="inline"
                  autoFocusName
                  nameInputId="quick-enquiry-company-name"
                  productId={payload?.productId}
                  productTitle={payload?.productTitle}
                  partNumber={payload?.partNumber}
                  modelNumber={payload?.modelNumber}
                  brandName={payload?.brandName}
                  conditionLabel={payload?.conditionLabel}
                  defaultCondition={payload?.defaultCondition}
                  defaultNotes={payload?.defaultNotes}
                  onClose={closeQuickEnquiry}
                />

                {/* Clean Tawwakal Contact Footer Strip */}
                <div className="mt-5 pt-3.5 border-t border-[#E2E8F0] space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Bhavnagar, Gujarat, India</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-semibold text-[#0B153B]">
                    <a
                      href="tel:+916356547827"
                      className="inline-flex items-center gap-1.5 hover:text-[#008C95] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>+91 6356547827</span>
                    </a>
                    <a
                      href="mailto:sales@tawwakalautomation.com"
                      className="inline-flex items-center gap-1.5 hover:text-[#008C95] transition-colors break-all"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>sales@tawwakalautomation.com</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </QuickEnquiryContext.Provider>
  )
}
