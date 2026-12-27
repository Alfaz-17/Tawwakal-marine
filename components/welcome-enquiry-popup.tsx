"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { Check, FileText, Loader2, Mail, Sparkles, X } from "lucide-react"
import api from "@/lib/api"
import {
  ENQUIRY_PURPOSES,
  extractProductHintFromLocation,
  formatAutoFilledProductLabel,
  shouldTriggerWelcomePopup,
  type ActivePageProductContext,
  type EnquiryPurpose,
} from "@/lib/welcome-popup"

const WELCOME_DONE_KEY = "twk_welcome_done"
const PAGES_VISITED_KEY = "twk_pages_visited"
const LAST_PRODUCT_KEY = "twk_last_product"
const SESSION_START_KEY = "twk_session_start"

function parseEmailOrPhone(contact: string): { email?: string; phone?: string } {
  const trimmed = contact.trim()
  if (!trimmed) return {}
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { email: trimmed }
  }
  return { phone: trimmed }
}

interface WelcomeEnquiryPopupProps {
  activePageContext: ActivePageProductContext | null
  isExternalModalOpen: boolean
  handledSignal: number
}

export function WelcomeEnquiryPopup({
  activePageContext,
  isExternalModalOpen,
  handledSignal,
}: WelcomeEnquiryPopupProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [purpose, setPurpose] = useState<EnquiryPurpose>("product-availability")
  const [companyOrName, setCompanyOrName] = useState("")
  const [contactInfo, setContactInfo] = useState("")
  const [productName, setProductName] = useState("")
  const [hasUserEditedProduct, setHasUserEditedProduct] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)

  const maxScrollRef = useRef(0)
  const maxScrollRatioRef = useRef(0)
  const pagesVisitedRef = useRef<string[]>([])

  const isSuppressedRoute = !pathname || pathname.startsWith("/admin") || pathname === "/contact"

  const resolvedContext = useMemo<ActivePageProductContext | null>(() => {
    if (activePageContext && (activePageContext.productTitle || activePageContext.partNumber || activePageContext.brandName)) {
      return activePageContext
    }
    if (typeof window !== "undefined") {
      const fromUrl = extractProductHintFromLocation(pathname || "", window.location.search)
      if (fromUrl) return fromUrl
      try {
        const stored = window.sessionStorage.getItem(LAST_PRODUCT_KEY)
        if (stored) {
          const parsed = JSON.parse(stored)
          if (parsed && (parsed.productTitle || parsed.partNumber)) return parsed
        }
      } catch {
        // ignore storage errors
      }
    }
    return null
  }, [activePageContext, pathname])

  const autoFillLabel = useMemo(() => formatAutoFilledProductLabel(resolvedContext), [resolvedContext])

  useEffect(() => {
    if (typeof window === "undefined") return
    if (activePageContext?.productId || activePageContext?.source === "product-page" || activePageContext?.source === "image-section") {
      try {
        window.sessionStorage.setItem(LAST_PRODUCT_KEY, JSON.stringify(activePageContext))
      } catch {
        // ignore storage errors
      }
    }
  }, [activePageContext])

  useEffect(() => {
    if (isOpen && !hasUserEditedProduct && autoFillLabel) {
      setProductName(autoFillLabel)
    }
  }, [isOpen, hasUserEditedProduct, autoFillLabel])

  useEffect(() => {
    if (handledSignal > 0 && typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(WELCOME_DONE_KEY, "1")
      } catch {
        // ignore
      }
      setIsOpen(false)
    }
  }, [handledSignal])

  useEffect(() => {
    if (typeof window === "undefined" || isSuppressedRoute) return

    try {
      if (!window.sessionStorage.getItem(SESSION_START_KEY)) {
        window.sessionStorage.setItem(SESSION_START_KEY, String(Date.now()))
      }
      const rawPages = window.sessionStorage.getItem(PAGES_VISITED_KEY)
      const list: string[] = rawPages ? JSON.parse(rawPages) : []
      if (!list.includes(pathname)) {
        list.push(pathname)
        window.sessionStorage.setItem(PAGES_VISITED_KEY, JSON.stringify(list))
      }
      pagesVisitedRef.current = list
    } catch {
      if (!pagesVisitedRef.current.includes(pathname)) {
        pagesVisitedRef.current.push(pathname)
      }
    }
  }, [pathname, isSuppressedRoute])

  useEffect(() => {
    if (typeof window === "undefined" || isSuppressedRoute) return

    const checkTrigger = () => {
      if (isOpen) return
      let alreadyHandled = false
      let sessionStart = Date.now()
      try {
        alreadyHandled = window.sessionStorage.getItem(WELCOME_DONE_KEY) === "1"
        const rawStart = window.sessionStorage.getItem(SESSION_START_KEY)
        if (rawStart) sessionStart = Number(rawStart) || sessionStart
      } catch {
        // ignore
      }

      const elapsedSeconds = (Date.now() - sessionStart) / 1000
      const canShow = shouldTriggerWelcomePopup({
        pathname: pathname || "/",
        alreadyHandled,
        hasOpenModal: isExternalModalOpen,
        elapsedSeconds,
        pagesVisited: pagesVisitedRef.current.length,
        maxScrollY: maxScrollRef.current,
        scrollRatio: maxScrollRatioRef.current,
      })

      if (canShow) {
        setHasUserEditedProduct(false)
        setIsOpen(true)
      }
    }

    const onScroll = () => {
      const y = window.scrollY || 0
      if (y > maxScrollRef.current) maxScrollRef.current = y
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const ratio = y / docHeight
      if (ratio > maxScrollRatioRef.current) maxScrollRatioRef.current = ratio
      checkTrigger()
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    const interval = window.setInterval(checkTrigger, 2500)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.clearInterval(interval)
    }
  }, [pathname, isSuppressedRoute, isExternalModalOpen, isOpen])

  const dismiss = () => {
    setIsOpen(false)
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(WELCOME_DONE_KEY, "1")
      } catch {
        // ignore
      }
    }
  }

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOpen])

  const selectedPurposeMeta = ENQUIRY_PURPOSES.find((p) => p.id === purpose) || ENQUIRY_PURPOSES[0]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const name = companyOrName.trim()
    const contact = contactInfo.trim()
    const prod = productName.trim()

    if (!name) {
      setError("Please enter your Name or Company Name.")
      return
    }
    if (!contact) {
      setError("Please enter your Email or Phone Number.")
      return
    }

    const { email, phone } = parseEmailOrPhone(contact)
    const itemTitle = prod || `${selectedPurposeMeta.label} Request`
    const notesParts = [
      `Enquiry Type: ${selectedPurposeMeta.label}`,
      prod ? `Product / Part: ${prod}` : "",
      resolvedContext?.partNumber ? `Detected Part #: ${resolvedContext.partNumber}` : "",
      typeof window !== "undefined" ? `Source Page: ${window.location.pathname}${window.location.search}` : "",
    ].filter(Boolean)

    setLoading(true)
    try {
      const res = await api.post("/orders", {
        customerName: name,
        companyName: name,
        customerPhone: phone,
        customerEmail: email,
        items: [
          {
            ...(resolvedContext?.productId ? { product: resolvedContext.productId } : {}),
            productTitle: itemTitle,
            ...(resolvedContext?.partNumber ? { partNumber: resolvedContext.partNumber } : {}),
            ...(resolvedContext?.modelNumber ? { modelNumber: resolvedContext.modelNumber } : {}),
            quantity: 1,
          },
        ],
        notes: notesParts.join("\n"),
      })

      const refCode = res?.data?._id
        ? `TWK-${String(res.data._id).slice(-6).toUpperCase()}`
        : `TWK-${Date.now().toString(36).toUpperCase()}`
      setSubmittedRef(refCode)

      if (typeof window !== "undefined") {
        try {
          window.sessionStorage.setItem(WELCOME_DONE_KEY, "1")
        } catch {
          // ignore
        }
        if (typeof (window as any).gtag === "function") {
          (window as any).gtag("event", "rfq_submit", {
            product_title: itemTitle,
            purpose: purpose,
          })
        }
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || "Could not send request. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (isSuppressedRoute) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-[#0B153B]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={dismiss}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-popup-title"
            className="bg-[#F8FAFC] w-full sm:max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6 rounded-t-2xl sm:rounded-2xl border border-[#CBD5E1] shadow-2xl relative"
          >
            <button
              type="button"
              onClick={dismiss}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-full text-slate-500 hover:text-[#0B153B] hover:bg-slate-200/70 transition-colors cursor-pointer"
              aria-label="Close welcome enquiry popup"
            >
              <X className="w-5 h-5" />
            </button>

            {submittedRef ? (
              <div className="text-center py-4 space-y-3.5">
                <div className="w-11 h-11 bg-[#008C95]/15 text-[#008C95] rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#008C95] mb-1">
                    Ref: {submittedRef}
                  </p>
                  <h3 className="text-base font-bold text-[#0B153B] mb-1">Request Received</h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                    Thank you, <strong>{companyOrName}</strong>. Our team will reply to{" "}
                    <strong>{contactInfo}</strong> regarding your {selectedPurposeMeta.label.toLowerCase()} request.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={dismiss}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#0B153B] hover:bg-[#008C95] text-white font-bold uppercase tracking-wider text-xs transition-colors cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                  <a
                    href={`mailto:sales@tawwakalautomation.com?subject=${encodeURIComponent(
                      `${selectedPurposeMeta.label} (${submittedRef}): ${productName || "General Enquiry"}`
                    )}`}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-[#CBD5E1] bg-white hover:bg-slate-50 text-xs font-bold uppercase tracking-wider text-[#0B153B] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#008C95]" />
                    <span>Email Desk</span>
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="pr-8 mb-4">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Tawwakal Marine &amp; Automation</span>
                  </div>
                  <h2
                    id="welcome-popup-title"
                    className="text-base sm:text-lg font-extrabold text-[#0B153B] uppercase tracking-tight leading-snug"
                  >
                    {selectedPurposeMeta.headline}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {selectedPurposeMeta.hint}
                  </p>
                </div>

                {/* Clear Reason Selector */}
                <div className="mb-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    How can we help you?
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ENQUIRY_PURPOSES.map((item) => {
                      const active = purpose === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPurpose(item.id)}
                          className={`px-2.5 py-2 rounded-lg text-[11px] font-bold text-left transition-all border cursor-pointer ${
                            active
                              ? "bg-[#0B153B] text-white border-[#0B153B] shadow-2xs"
                              : "bg-white text-[#0B153B] border-[#CBD5E1] hover:border-[#008C95]"
                          }`}
                        >
                          {item.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  {error && (
                    <div className="p-2.5 bg-red-50 text-red-600 text-xs border border-red-200 rounded-lg">
                      {error}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="welcome-name-input"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#0B153B] mb-1"
                    >
                      Name / Company Name *
                    </label>
                    <input
                      id="welcome-name-input"
                      type="text"
                      required
                      value={companyOrName}
                      onChange={(e) => setCompanyOrName(e.target.value)}
                      placeholder="Your name or company"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-sm sm:text-xs rounded-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="welcome-contact-input"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#0B153B] mb-1"
                    >
                      Email / Phone Number *
                    </label>
                    <input
                      id="welcome-contact-input"
                      type="text"
                      required
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="email@company.com or +91 98..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-sm sm:text-xs rounded-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="welcome-product-input"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#0B153B] mb-1"
                    >
                      Product Name / Part # <span className="font-normal text-slate-500">(Optional)</span>
                    </label>
                    <input
                      id="welcome-product-input"
                      type="text"
                      value={productName}
                      onChange={(e) => {
                        setHasUserEditedProduct(true)
                        setProductName(e.target.value)
                      }}
                      placeholder="e.g. Schneider LTMR08PFM or PLC module"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-sm sm:text-xs rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#008C95] hover:bg-[#0B153B] text-white font-bold uppercase tracking-wider text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-xl shadow-sm cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4" />
                        <span>Submit {selectedPurposeMeta.label}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={dismiss}
                    className="w-full py-1.5 text-[11px] font-semibold text-slate-500 hover:text-[#0B153B] transition-colors cursor-pointer"
                  >
                    Maybe later
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
