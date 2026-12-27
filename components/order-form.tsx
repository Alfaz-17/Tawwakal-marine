"use client"

import { useEffect, useMemo, useState } from "react"
import { FileText, Check, Loader2, Mail, Plus, ChevronDown } from "lucide-react"
import api from "@/lib/api"

interface OrderFormProps {
  productId?: string
  productTitle?: string
  partNumber?: string
  modelNumber?: string
  brandName?: string
  conditionLabel?: string
  defaultCondition?: string
  defaultNotes?: string
  mode?: "inline" | "modal"
  nameInputId?: string
  autoFocusName?: boolean
  onClose?: () => void
}

function parseEmailOrPhone(contact: string): { email?: string; phone?: string } {
  const trimmed = contact.trim()
  if (!trimmed) return {}
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { email: trimmed }
  }
  return { phone: trimmed }
}

function buildInitialProductInput(productTitle?: string, partNumber?: string, brandName?: string): string {
  const title = String(productTitle || "").trim()
  const part = String(partNumber || "").trim()
  if (title && part && !title.toLowerCase().includes(part.toLowerCase())) {
    return `${title} (${part})`
  }
  if (title) return title
  if (part) return part
  if (brandName) return `${String(brandName).trim()} Spare Parts`
  return ""
}

export function OrderForm({
  productId,
  productTitle,
  partNumber,
  modelNumber,
  brandName,
  conditionLabel,
  defaultCondition,
  defaultNotes,
  nameInputId = "rfq-company-name",
  autoFocusName = false,
  onClose,
}: OrderFormProps) {
  const [loading, setLoading] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [error, setError] = useState("")

  const initialProductInput = useMemo(
    () => buildInitialProductInput(productTitle, partNumber, brandName),
    [productTitle, partNumber, brandName]
  )
  const hasSpecificItem = Boolean(productId || productTitle || partNumber || brandName)
  const resolvedTitle = initialProductInput || (partNumber ? `Part Enquiry: ${partNumber}` : "Spare Part Enquiry")
  const resolvedCondition =
    conditionLabel ||
    (defaultCondition ? defaultCondition.replace(/-/g, " ") : "")

  const [showNoteField, setShowNoteField] = useState(Boolean(defaultNotes))
  const [companyName, setCompanyName] = useState("")
  const [contactInfo, setContactInfo] = useState("")
  const [productInput, setProductInput] = useState(initialProductInput)
  const [userNote, setUserNote] = useState(defaultNotes || "")

  const backendProductSummary = useMemo(() => {
    if (!hasSpecificItem && !productInput.trim()) return ""
    return [
      productInput.trim() ? `Requested Item: ${productInput.trim()}` : "",
      productTitle && productTitle !== productInput.trim() ? `Catalog Product: ${productTitle}` : "",
      partNumber ? `Part Number: ${partNumber}` : "",
      modelNumber && modelNumber !== partNumber ? `Model: ${modelNumber}` : "",
      brandName ? `Brand: ${brandName}` : "",
      resolvedCondition ? `Condition: ${resolvedCondition}` : "",
    ]
      .filter(Boolean)
      .join("\n")
  }, [hasSpecificItem, productInput, productTitle, partNumber, modelNumber, brandName, resolvedCondition])

  useEffect(() => {
    setProductInput(initialProductInput)
    setShowNoteField(Boolean(defaultNotes))
    setUserNote(defaultNotes || "")
  }, [initialProductInput, defaultNotes])

  useEffect(() => {
    if (typeof window === "undefined") return
    const shouldFocus = autoFocusName || window.location.hash === "#rfq-form"
    if (!shouldFocus) return

    const timer = window.setTimeout(() => {
      document.getElementById(nameInputId)?.focus()
    }, 150)
    return () => window.clearTimeout(timer)
  }, [autoFocusName, nameInputId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const company = companyName.trim()
    const contact = contactInfo.trim()
    const enteredProduct = productInput.trim()

    if (!company) {
      setError("Please enter your Name or Company Name.")
      return
    }
    if (!contact) {
      setError("Please enter your Email or Phone number.")
      return
    }
    if (!hasSpecificItem && !enteredProduct && !userNote.trim()) {
      setError("Please enter the product name, part number, or requirement details.")
      return
    }

    const finalProductTitle = enteredProduct || resolvedTitle
    const { email, phone } = parseEmailOrPhone(contact)
    const combinedNotes = [backendProductSummary, userNote.trim()]
      .filter(Boolean)
      .join("\n\nCustomer Note:\n")

    setLoading(true)

    try {
      const res = await api.post("/orders", {
        customerName: company,
        companyName: company,
        customerPhone: phone,
        customerEmail: email,
        items: [
          {
            ...(productId ? { product: productId } : {}),
            productTitle: finalProductTitle,
            ...(partNumber ? { partNumber } : {}),
            ...(modelNumber ? { modelNumber } : {}),
            preferredCondition: defaultCondition || "any",
            quantity: 1,
          },
        ],
        notes: combinedNotes || finalProductTitle,
      })

      const refCode = res?.data?._id
        ? `TWK-${String(res.data._id).slice(-6).toUpperCase()}`
        : `TWK-${Date.now().toString(36).toUpperCase()}`
      setSubmittedRef(refCode)

      if (typeof window !== "undefined" && typeof (window as any).gtag === "function") {
        (window as any).gtag("event", "rfq_submit", {
          product_title: finalProductTitle,
          part_number: partNumber || modelNumber || "",
        })
      }
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Could not send enquiry. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSubmittedRef(null)
    setError("")
    setCompanyName("")
    setContactInfo("")
    setProductInput(initialProductInput)
    setUserNote(defaultNotes || "")
    onClose?.()
  }

  if (submittedRef) {
    return (
      <div className="text-center py-4 space-y-3.5">
        <div className="w-11 h-11 bg-[#008C95]/15 text-[#008C95] rounded-full flex items-center justify-center mx-auto">
          <Check className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#008C95] mb-1">
            Ref: {submittedRef}
          </p>
          <h3 className="text-base font-bold text-[#0B153B] mb-1">
            Enquiry Sent
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
            Thanks, <strong>{companyName}</strong>. We&apos;ll reply to{" "}
            <strong>{contactInfo}</strong> with availability &amp; unit photos.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#0B153B] hover:bg-[#008C95] text-white font-bold uppercase tracking-wider text-xs transition-colors cursor-pointer"
          >
            {onClose ? "Done" : "Send Another"}
          </button>
          <a
            href={`mailto:sales@tawwakalautomation.com?subject=${encodeURIComponent(
              `Enquiry ${submittedRef}: ${resolvedTitle}`
            )}`}
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#CBD5E1] bg-white hover:bg-slate-50 text-xs font-bold uppercase tracking-wider text-[#0B153B] inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#008C95]" />
            <span>Email Desk</span>
          </a>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="p-2.5 bg-red-50 text-red-600 text-xs border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Single compact Product Chip (only shown when inline or when header doesn't already show it) */}
      {hasSpecificItem && !onClose && (
        <div className="px-3 py-2 rounded-lg bg-white border border-[#CBD5E1] text-xs">
          <div className="font-bold text-[#0B153B] truncate">{resolvedTitle}</div>
          {(partNumber || resolvedCondition) && (
            <div className="text-[11px] text-slate-500 truncate">
              {partNumber ? `Part: ${partNumber}` : ""}
              {partNumber && resolvedCondition ? " · " : ""}
              {resolvedCondition}
            </div>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor={nameInputId}
          className="block text-[11px] font-bold uppercase tracking-wider text-[#0B153B] mb-1"
        >
          Name / Company Name *
        </label>
        <input
          id={nameInputId}
          type="text"
          required
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-sm sm:text-xs rounded-lg"
          placeholder="Your name or company"
        />
      </div>

      <div>
        <label
          htmlFor={`${nameInputId}-contact`}
          className="block text-[11px] font-bold uppercase tracking-wider text-[#0B153B] mb-1"
        >
          Email or Phone *
        </label>
        <input
          id={`${nameInputId}-contact`}
          type="text"
          required
          value={contactInfo}
          onChange={(e) => setContactInfo(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-sm sm:text-xs rounded-lg"
          placeholder="email@company.com or +91 98..."
        />
      </div>

      <div>
        <label
          htmlFor={`${nameInputId}-product`}
          className="block text-[11px] font-bold uppercase tracking-wider text-[#0B153B] mb-1"
        >
          Product Name / Part #{" "}
          {hasSpecificItem ? (
            <span className="font-normal text-[#008C95]">(Auto-filled)</span>
          ) : (
            <span className="font-normal text-slate-500">(Optional if detailed below)</span>
          )}
        </label>
        <input
          id={`${nameInputId}-product`}
          type="text"
          value={productInput}
          onChange={(e) => setProductInput(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-sm sm:text-xs rounded-lg"
          placeholder="e.g. Schneider LTMR08PFM or Siemens S7-300 CPU"
        />
      </div>

      {hasSpecificItem || productInput.trim() ? (
        <div>
          {!showNoteField ? (
            <button
              type="button"
              onClick={() => setShowNoteField(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008C95] hover:text-[#0B153B] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add note, quantity or port (optional)</span>
            </button>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#0B153B]">
                  Note / Port (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setShowNoteField(false)}
                  className="text-[10.5px] text-slate-500 hover:text-[#0B153B] inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <span>Hide</span>
                  <ChevronDown className="w-3 h-3 rotate-180" />
                </button>
              </div>
              <textarea
                value={userNote}
                onChange={(e) => setUserNote(e.target.value)}
                placeholder="Required quantity, delivery country, or photo request..."
                className="w-full px-3 py-2 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-xs rounded-lg resize-none"
                rows={2}
              />
            </div>
          )}
        </div>
      ) : (
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0B153B] mb-1">
            Requirement Details <span className="font-normal text-slate-500">(or enter Product Name above)</span>
          </label>
          <textarea
            value={userNote}
            onChange={(e) => setUserNote(e.target.value)}
            placeholder="e.g. Required quantity, brand, voltage, or delivery port..."
            className="w-full px-3 py-2 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none text-xs rounded-lg resize-none"
            rows={2}
          />
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-[#008C95] hover:bg-[#0B153B] text-white font-bold uppercase tracking-wider text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-xl shadow-sm cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <FileText className="w-4 h-4" />
            Send Quick Enquiry
          </>
        )}
      </button>
    </form>
  )
}
