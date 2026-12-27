"use client"

import React, { createContext, useCallback, useContext, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { MessageSquarePlus, X } from "lucide-react"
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
          aria-label="Quick Enquiry"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span>Quick Enquiry</span>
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
              className="bg-[#F8FAFC] w-full sm:max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6 rounded-t-2xl sm:rounded-2xl border border-[#CBD5E1] shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-enquiry-modal-title"
            >
              <button
                type="button"
                onClick={closeQuickEnquiry}
                className="absolute top-3.5 right-3.5 p-1.5 rounded-full text-slate-500 hover:text-[#0B153B] hover:bg-slate-200/70 transition-colors cursor-pointer"
                aria-label="Close quick enquiry dialog"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-3.5 pr-8">
                <h2
                  id="quick-enquiry-modal-title"
                  className="text-base font-extrabold text-[#0B153B] uppercase tracking-tight"
                >
                  {payload?.heading || "Quick Enquiry"}
                </h2>
                {payload?.productTitle ? (
                  <div className="mt-2 px-3 py-2 rounded-lg bg-white border border-[#CBD5E1] text-xs">
                    <div className="font-bold text-[#0B153B] leading-snug">{payload.productTitle}</div>
                    {(payload.partNumber || payload.conditionLabel) && (
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {payload.partNumber ? `Part: ${payload.partNumber}` : ""}
                        {payload.partNumber && payload.conditionLabel ? " · " : ""}
                        {payload.conditionLabel}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 mt-0.5">
                    Enter your company name and email or phone below.
                  </p>
                )}
              </div>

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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </QuickEnquiryContext.Provider>
  )
}
