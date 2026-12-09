"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, FileText, Check, Loader2, Mail, PackageCheck } from "lucide-react"
import api from "@/lib/api"

interface OrderFormProps {
  productId: string
  productTitle: string
  partNumber?: string
  modelNumber?: string
  brandName?: string
  conditionLabel?: string
  defaultCondition?: string
  mode?: "inline" | "modal"
  nameInputId?: string
  onClose?: () => void
}

export function OrderForm({
  productId,
  productTitle,
  partNumber,
  modelNumber,
  brandName,
  conditionLabel,
  defaultCondition,
  mode = "inline",
  nameInputId = "rfq-company-name",
  onClose,
}: OrderFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [error, setError] = useState("")

  const resolvedCondition =
    conditionLabel ||
    (defaultCondition ? defaultCondition.replace(/-/g, " ") : "Verified Condition")

  const autoProductText = useMemo(() => {
    return [
      `Product: ${productTitle}`,
      partNumber ? `Part Number: ${partNumber}` : "",
      modelNumber && modelNumber !== partNumber ? `Model: ${modelNumber}` : "",
      brandName ? `Brand: ${brandName}` : "",
      `Condition: ${resolvedCondition}`,
    ]
      .filter(Boolean)
      .join("\n")
  }, [productTitle, partNumber, modelNumber, brandName, resolvedCondition])

  const [formData, setFormData] = useState({
    companyName: "",
    customerEmail: "",
    customerPhone: "",
    quantity: 1,
    notes: autoProductText,
  })

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      notes: autoProductText,
    }))
  }, [autoProductText])

  useEffect(() => {
    if (mode === "inline" && typeof window !== "undefined" && window.location.hash === "#rfq-form") {
      const timer = window.setTimeout(() => {
        document.getElementById(nameInputId)?.focus()
      }, 250)
      return () => window.clearTimeout(timer)
    }
  }, [mode, nameInputId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const company = formData.companyName.trim()
    const email = formData.customerEmail.trim()
    const phone = formData.customerPhone.trim()

    if (!company) {
      setError("Please enter your Company Name or Buyer Name.")
      return
    }
    if (!email && !phone) {
      setError("Please enter your Email Address or Phone / Contact Info.")
      return
    }

    setLoading(true)

    try {
      const qty = Math.max(1, Number(formData.quantity) || 1)
      const noteText = formData.notes.trim() || autoProductText

      const res = await api.post("/orders", {
        customerName: company,
        companyName: company,
        customerPhone: phone || undefined,
        customerEmail: email || undefined,
        items: [
          {
            product: productId,
            productTitle,
            ...(partNumber ? { partNumber } : {}),
            ...(modelNumber ? { modelNumber } : {}),
            preferredCondition: defaultCondition || "any",
            quantity: qty,
          },
        ],
        notes: noteText,
      })

      const refCode = res?.data?._id
        ? `TWK-${String(res.data._id).slice(-6).toUpperCase()}`
        : `TWK-${Date.now().toString(36).toUpperCase()}`
      setSubmittedRef(refCode)

      if (typeof window !== "undefined" && typeof (window as any).gtag === "function") {
        (window as any).gtag("event", "rfq_submit", {
          product_title: productTitle,
          part_number: partNumber || modelNumber || "",
          quantity: qty,
        })
      }
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Failed to submit quotation request. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  const resetFormAndClose = (closeModal = false) => {
    if (closeModal) {
      setIsOpen(false)
    }
    setSubmittedRef(null)
    setError("")
    setFormData({
      companyName: "",
      customerEmail: "",
      customerPhone: "",
      quantity: 1,
      notes: autoProductText,
    })
    if (closeModal) {
      onClose?.()
    }
  }

  const confirmationContent = submittedRef ? (
    <div className="text-center py-4 sm:py-5 space-y-4">
      <div className="w-12 h-12 bg-[#008C95]/15 text-[#008C95] rounded-full flex items-center justify-center mx-auto">
        <Check className="w-6 h-6" />
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#008C95] mb-1">
          RFQ Reference: {submittedRef}
        </p>
        <h3 className="text-base sm:text-lg font-bold text-[#0B153B] mb-1.5 uppercase tracking-wide">
          Quotation Request Received
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed max-w-md mx-auto">
          Thank you, <strong>{formData.companyName}</strong>. Our quotation desk will reply to{" "}
          <strong>{formData.customerEmail || formData.customerPhone}</strong> with current pricing and live unit photos for{" "}
          <strong>{productTitle}</strong> ({formData.quantity} pcs).
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 pt-1">
        <button
          type="button"
          onClick={() => resetFormAndClose(mode === "modal")}
          className="flex-1 py-2.5 px-4 rounded-xl bg-[#0B153B] hover:bg-[#008C95] text-white font-bold uppercase tracking-wider text-xs transition-colors cursor-pointer"
        >
          {mode === "modal" ? "Done & Close" : "Submit Another RFQ"}
        </button>
        <a
          href={`mailto:sales@tawwakalautomation.com?subject=${encodeURIComponent(
            `RFQ ${submittedRef}: ${productTitle}`
          )}`}
          className="flex-1 py-2.5 px-4 rounded-xl border border-[#CBD5E1] bg-white hover:bg-slate-50 text-xs font-bold uppercase tracking-wider text-[#0B153B] inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Mail className="w-3.5 h-3.5 text-[#008C95]" />
          <span>Email Sales Desk</span>
        </a>
      </div>
    </div>
  ) : null

  const formContent = (
    <>
      {error && (
        <div className="mb-3 p-3 bg-red-50 text-red-600 text-xs border border-red-200 rounded-xl">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={`space-y-3 ${mode === "modal" ? "max-h-[75vh] overflow-y-auto pr-1" : ""}`}
      >
        {/* Auto-Attached Product Info Banner + Quantity */}
        <div className="p-3 rounded-xl bg-white border border-[#DDE4EC] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#008C95] mb-0.5">
              <PackageCheck className="w-3.5 h-3.5" />
              <span>Auto-Attached Product</span>
            </div>
            <p className="text-xs font-bold text-[#0B153B] truncate">{productTitle}</p>
            <p className="text-[11px] text-slate-500 truncate">
              {partNumber ? `Part: ${partNumber}` : modelNumber ? `Model: ${modelNumber}` : ""}
              {(partNumber || modelNumber) && " · "}
              {resolvedCondition}
            </p>
          </div>

          <div className="shrink-0">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Qty
            </label>
            <div className="flex items-center border border-[#DDE4EC] rounded-lg overflow-hidden bg-[#F8FAFC] w-24">
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    quantity: Math.max(1, Number(prev.quantity || 1) - 1),
                  }))
                }
                className="w-7 h-7 flex items-center justify-center text-[#0B153B] hover:bg-slate-200 text-sm font-bold shrink-0 cursor-pointer"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                value={formData.quantity}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10)
                  setFormData((prev) => ({
                    ...prev,
                    quantity: Number.isFinite(parsed) && parsed > 0 ? parsed : 1,
                  }))
                }}
                aria-label="Required quantity"
                className="w-full h-7 text-center text-xs font-bold text-[#0B153B] bg-white focus:outline-none [appearance:textfield]"
              />
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    quantity: Number(prev.quantity || 1) + 1,
                  }))
                }
                className="w-7 h-7 flex items-center justify-center text-[#0B153B] hover:bg-slate-200 text-sm font-bold shrink-0 cursor-pointer"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Company Name */}
        <div>
          <label
            htmlFor={nameInputId}
            className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1"
          >
            Company Name *
          </label>
          <input
            id={nameInputId}
            type="text"
            required
            value={formData.companyName}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, companyName: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 bg-white border border-[#DDE4EC] focus:border-[#008C95] focus:outline-none text-xs rounded-lg"
            placeholder="Your Company or Buyer Name"
          />
        </div>

        {/* Email OR Contact Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Business Email
            </label>
            <input
              type="email"
              value={formData.customerEmail}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, customerEmail: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 bg-white border border-[#DDE4EC] focus:border-[#008C95] focus:outline-none text-xs rounded-lg"
              placeholder="procurement@company.com"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Phone / Contact Info
            </label>
            <input
              type="text"
              value={formData.customerPhone}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, customerPhone: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 bg-white border border-[#DDE4EC] focus:border-[#008C95] focus:outline-none text-xs rounded-lg"
              placeholder="+91 / Phone or direct contact"
            />
          </div>
        </div>
        <p className="text-[10.5px] text-slate-500 -mt-1">
          Enter your Email or Phone / Contact Info (either one is required).
        </p>

        {/* Auto-Pasted Product Details */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
            Product Details (Auto-Pasted · Add Note Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, notes: e.target.value }))
            }
            className="w-full px-3.5 py-2 bg-[#F8FAFC] focus:bg-white border border-[#DDE4EC] focus:border-[#008C95] focus:outline-none text-[11.5px] text-[#0B153B] rounded-lg resize-none leading-relaxed"
            rows={3}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-[#0B153B] hover:bg-[#008C95] text-white font-bold uppercase tracking-wider text-xs transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 rounded-xl shadow-sm hover:shadow-md cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting RFQ...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              Submit Quotation Request (RFQ)
            </>
          )}
        </button>
      </form>
    </>
  )

  if (mode === "inline") {
    return <div>{confirmationContent || formContent}</div>
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full py-4 bg-primary hover:bg-accent text-white font-semibold uppercase tracking-wider text-xs transition-all duration-300 flex items-center justify-center gap-2 rounded-full shadow-md hover:shadow-lg cursor-pointer"
      >
        <FileText className="w-4 h-4" />
        Request Quotation (RFQ)
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-primary/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !loading && setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-lg p-6 sm:p-7 rounded-[28px] border border-black/[0.08] shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => !loading && setIsOpen(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-primary transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>

              {!submittedRef && (
                <div className="mb-4 pb-3 border-b border-border">
                  <span className="text-[#008C95] text-[10px] font-bold uppercase tracking-widest block mb-1">
                    B2B RFQ
                  </span>
                  <h2 className="text-lg font-bold text-[#0B153B] uppercase tracking-tight">
                    Request Quotation
                  </h2>
                </div>
              )}

              {confirmationContent || formContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
