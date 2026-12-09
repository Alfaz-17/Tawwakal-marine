"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, FileText, Check, Loader2, Paperclip } from "lucide-react"
import api from "@/lib/api"

interface OrderFormProps {
  productId: string
  productTitle: string
  partNumber?: string
  modelNumber?: string
  defaultCondition?: string
  onClose?: () => void
}

interface AttachmentItem {
  name: string
  url: string
  mimeType?: string
  size?: number
}

export function OrderForm({
  productId,
  productTitle,
  partNumber,
  modelNumber,
  defaultCondition,
  onClose,
}: OrderFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingAttachment, setUploadingAttachment] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [purchaseType, setPurchaseType] = useState<"single" | "multi" | "bulk">("single")
  const [requestPhotos, setRequestPhotos] = useState(true)

  const initialCondition =
    defaultCondition === "new-unused"
      ? "new-unused"
      : defaultCondition === "brand-new-sealed"
        ? "brand-new-sealed"
        : "any"

  const [formData, setFormData] = useState({
    customerName: "",
    companyName: "",
    customerPhone: "",
    customerEmail: "",
    quantity: 1,
    preferredCondition: initialCondition,
    deliveryCountry: "",
    deliveryPort: "",
    requiredDate: "",
    notes: ""
  })
  const [attachments, setAttachments] = useState<AttachmentItem[]>([])

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingAttachment(true)
    setError("")
    try {
      const payload = new FormData()
      payload.append("file", file)
      const res = await fetch("/api/orders/attachment", {
        method: "POST",
        body: payload,
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Attachment upload failed")
      }
      if (data?.attachment) {
        setAttachments(prev => [...prev, data.attachment])
      }
    } catch (err: any) {
      setError(err?.message || "Could not upload attachment.")
    } finally {
      setUploadingAttachment(false)
      e.target.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const noteParts: string[] = []
      if (purchaseType === "bulk") {
        noteParts.push("Purchase Type: Bulk / Full-Lot Enquiry")
      } else if (purchaseType === "multi") {
        noteParts.push("Purchase Type: Multiple Pieces")
      } else {
        noteParts.push("Purchase Type: Single Piece")
      }
      if (requestPhotos) {
        noteParts.push("Requested: Actual chassis & label photos before PO")
      }
      if (formData.notes.trim()) {
        noteParts.push(formData.notes.trim())
      }

      const res = await api.post("/orders", {
        customerName: formData.customerName.trim(),
        companyName: formData.companyName.trim() || undefined,
        customerPhone: formData.customerPhone.trim(),
        customerEmail: formData.customerEmail.trim(),
        deliveryCountry: formData.deliveryCountry.trim() || undefined,
        deliveryPort: formData.deliveryPort.trim() || undefined,
        requiredDate: formData.requiredDate || undefined,
        attachments,
        items: [{
          product: productId,
          productTitle: productTitle,
          ...(partNumber ? { partNumber } : {}),
          ...(modelNumber ? { modelNumber } : {}),
          preferredCondition: formData.preferredCondition,
          quantity: Math.max(1, Number(formData.quantity) || 1)
        }],
        notes: noteParts.join(" | ")
      })

      const refCode = res?.data?._id
        ? `TWK-${String(res.data._id).slice(-6).toUpperCase()}`
        : `TWK-${Date.now().toString(36).toUpperCase()}`
      setSubmittedRef(refCode)

      if (typeof window !== "undefined" && typeof (window as any).gtag === "function") {
        (window as any).gtag("event", "rfq_submit", {
          product_title: productTitle,
          part_number: partNumber || modelNumber || "",
          purchase_type: purchaseType,
          quantity: Math.max(1, Number(formData.quantity) || 1),
        })
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to submit quotation request. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const resetFormAndClose = () => {
    setIsOpen(false)
    setSubmittedRef(null)
    setAttachments([])
    setPurchaseType("single")
    setRequestPhotos(true)
    setFormData({
      customerName: "",
      companyName: "",
      customerPhone: "",
      customerEmail: "",
      quantity: 1,
      preferredCondition: initialCondition,
      deliveryCountry: "",
      deliveryPort: "",
      requiredDate: "",
      notes: ""
    })
    onClose?.()
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-4 bg-primary hover:bg-accent text-white font-semibold uppercase tracking-wider text-xs transition-all duration-300 flex items-center justify-center gap-2 rounded-full shadow-md hover:shadow-lg"
      >
        <FileText className="w-4 h-4" />
        Request Current Price &amp; Photos (Single / Bulk)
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
              className="bg-white w-full max-w-md p-6 sm:p-8 rounded-[32px] border border-black/[0.08] shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => !loading && setIsOpen(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-primary transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>

              {submittedRef ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-14 h-14 bg-accent/20 text-accent rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-accent mb-1">
                      Ref: {submittedRef}
                    </p>
                    <h3 className="text-lg font-bold text-[#0B153B] mb-2 uppercase tracking-wide">
                      Quotation Request Received
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Our sales desk is verifying current pricing{requestPhotos ? ", label close-up photos," : ""} and dispatch options for <strong>{productTitle}</strong> ({formData.quantity} pcs).
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 pt-2">
                    <a
                      href={`https://wa.me/916356547827?text=${encodeURIComponent(`Hello Tawwakal Automation, following up on RFQ ${submittedRef} for ${productTitle} (${formData.quantity} pcs, ${purchaseType}).`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-lg bg-[#25D366] text-white font-bold uppercase tracking-wider text-xs"
                    >
                      Fast-Track on WhatsApp ({submittedRef})
                    </a>
                    <button
                      type="button"
                      onClick={resetFormAndClose}
                      className="w-full py-2 rounded-lg border border-border text-xs font-semibold text-primary hover:bg-muted/40"
                    >
                      Done &amp; Close
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-4 pb-3 border-b border-border">
                    <span className="text-accent text-[10px] font-bold uppercase tracking-widest block mb-1">B2B RFQ</span>
                    <h2 className="text-lg font-bold text-[#0B153B] uppercase tracking-tight">Request Quotation</h2>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                      {productTitle}
                      {partNumber ? ` · Part: ${partNumber}` : ""}
                      {modelNumber && modelNumber !== partNumber ? ` · Model: ${modelNumber}` : ""}
                    </p>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs border border-red-200 rounded">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.customerName}
                          onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                          className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                          placeholder="e.g. Rajesh Patel"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Company / Vessel Name
                        </label>
                        <input
                          type="text"
                          value={formData.companyName}
                          onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                          className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                          placeholder="e.g. Nordic Marine Ltd"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.customerPhone}
                          onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                          className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                          placeholder="+91 / International Number"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Business Email
                        </label>
                        <input
                          type="email"
                          value={formData.customerEmail}
                          onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                          className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                          placeholder="procurement@company.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Enquiry Type (Single vs Bulk)
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 mb-3">
                        {(
                          [
                            { id: "single", label: "Single Piece" },
                            { id: "multi", label: "Multiple Pcs" },
                            { id: "bulk", label: "Bulk / Full Lot" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setPurchaseType(opt.id)
                              if (opt.id === "single") {
                                setFormData((prev) => ({ ...prev, quantity: 1 }))
                              } else if (opt.id === "multi" && formData.quantity < 2) {
                                setFormData((prev) => ({ ...prev, quantity: 2 }))
                              } else if (opt.id === "bulk" && formData.quantity < 5) {
                                setFormData((prev) => ({ ...prev, quantity: 10 }))
                              }
                            }}
                            className={`py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider rounded border transition-colors ${
                              purchaseType === opt.id
                                ? "bg-[#061D45] text-white border-[#061D45]"
                                : "bg-[#F4F7FA] text-[#0B153B] border-border hover:border-accent"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Required Quantity
                        </label>
                        <div className="flex items-center border border-border rounded overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, quantity: Math.max(1, Number(formData.quantity || 1) - 1) })}
                            className="w-9 h-8 flex items-center justify-center text-primary bg-[#F4F7FA] hover:bg-muted text-base font-bold shrink-0"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={formData.quantity}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10)
                              setFormData({ ...formData, quantity: Number.isFinite(parsed) && parsed > 0 ? parsed : 1 })
                            }}
                            aria-label="Required quantity"
                            className="w-full h-8 text-center text-xs font-bold text-primary focus:outline-none [appearance:textfield]"
                          />
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, quantity: Number(formData.quantity || 1) + 1 })}
                            className="w-9 h-8 flex items-center justify-center text-primary bg-[#F4F7FA] hover:bg-muted text-base font-bold shrink-0"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Preferred Condition
                        </label>
                        <select
                          value={formData.preferredCondition}
                          onChange={(e) => setFormData({ ...formData, preferredCondition: e.target.value })}
                          className="w-full px-3 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded font-medium"
                        >
                          <option value="new-unused">New / Unused</option>
                          <option value="any">Any Verified Condition</option>
                          <option value="brand-new-sealed">Brand New (Sealed)</option>
                          <option value="new-open-box">New Surplus / Open Box</option>
                          <option value="refurbished-tested">Refurbished &amp; Tested</option>
                          <option value="used-tested">Used / Tested Working</option>
                          <option value="reconditioned">Reconditioned</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Delivery Country
                        </label>
                        <input
                          type="text"
                          value={formData.deliveryCountry}
                          onChange={(e) => setFormData({ ...formData, deliveryCountry: e.target.value })}
                          className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                          placeholder="e.g. UAE, Singapore, India"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Delivery Port / City
                        </label>
                        <input
                          type="text"
                          value={formData.deliveryPort}
                          onChange={(e) => setFormData({ ...formData, deliveryPort: e.target.value })}
                          className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                          placeholder="e.g. Jebel Ali, Rotterdam"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Required Date
                        </label>
                        <input
                          type="date"
                          value={formData.requiredDate}
                          onChange={(e) => setFormData({ ...formData, requiredDate: e.target.value })}
                          className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Attachment (PDF / Image)
                        </label>
                        <label className="w-full px-3 py-2 bg-[#F4F7FA] border border-dashed border-border hover:border-accent text-xs rounded flex items-center gap-2 cursor-pointer text-primary font-medium">
                          {uploadingAttachment ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Paperclip className="w-3.5 h-3.5 text-accent shrink-0" />
                              <span className="truncate">Attach nameplate / BOM</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept=".pdf,image/png,image/jpeg,image/webp"
                            onChange={handleAttachmentUpload}
                            disabled={uploadingAttachment}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {attachments.map((att, idx) => (
                          <span
                            key={`${att.url}-${idx}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 text-[11px] font-medium text-[#0B153B]"
                          >
                            <span className="truncate max-w-[160px]">{att.name}</span>
                            <button
                              type="button"
                              onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                              className="text-red-500 hover:text-red-700"
                              aria-label="Remove attachment"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <label className="flex items-center gap-2 text-[11px] text-[#0B153B] font-medium cursor-pointer pt-0.5">
                      <input
                        type="checkbox"
                        checked={requestPhotos}
                        onChange={(e) => setRequestPhotos(e.target.checked)}
                        className="w-3.5 h-3.5 accent-accent"
                      />
                      <span>Send live unit &amp; nameplate photos before order confirmation</span>
                    </label>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Requirement Details / Revision Notes
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded resize-none"
                        rows={2}
                        placeholder="Mention required revision, bulk target offer, vessel name, or shipping instructions..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || uploadingAttachment}
                      className="w-full py-3 bg-accent text-white font-bold uppercase tracking-wider text-xs hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded shadow-sm"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Submitting Enquiry...
                        </>
                      ) : (
                        "Submit Quotation Request"
                      )}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
