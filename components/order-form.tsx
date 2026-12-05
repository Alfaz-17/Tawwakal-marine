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
  onClose?: () => void
}

interface AttachmentItem {
  name: string
  url: string
  mimeType?: string
  size?: number
}

export function OrderForm({ productId, productTitle, partNumber, modelNumber, onClose }: OrderFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingAttachment, setUploadingAttachment] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    quantity: 1,
    preferredCondition: "any",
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
      await api.post("/orders", {
        customerName: formData.customerName.trim(),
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
          quantity: formData.quantity
        }],
        notes: formData.notes.trim()
      })

      setSuccess(true)
      setTimeout(() => {
        setIsOpen(false)
        setSuccess(false)
        setAttachments([])
        setFormData({
          customerName: "",
          customerPhone: "",
          customerEmail: "",
          quantity: 1,
          preferredCondition: "any",
          deliveryCountry: "",
          deliveryPort: "",
          requiredDate: "",
          notes: ""
        })
      }, 2500)
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to submit quotation request. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-4 bg-primary hover:bg-accent text-white font-semibold uppercase tracking-wider text-xs transition-all duration-300 flex items-center justify-center gap-2 rounded-full shadow-md hover:shadow-lg"
      >
        <FileText className="w-4 h-4" />
        Request a Quote for this Item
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

              {success ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 bg-accent/20 text-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0B153B] mb-2 uppercase tracking-wide">
                    Quotation Request Received
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Our team will review your requirement for <strong>{productTitle}</strong> and follow up with commercial terms.
                  </p>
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
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Contact / Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.customerName}
                        onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                        className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded"
                        placeholder="e.g. Acme Marine Services"
                      />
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Required Quantity
                        </label>
                        <div className="flex items-center border border-border rounded overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, quantity: Math.max(1, formData.quantity - 1) })}
                            className="w-9 h-8 flex items-center justify-center text-primary bg-[#F4F7FA] hover:bg-muted text-base font-bold"
                          >
                            −
                          </button>
                          <span className="flex-1 text-center text-xs font-bold text-primary">
                            {formData.quantity} unit(s)
                          </span>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, quantity: formData.quantity + 1 })}
                            className="w-9 h-8 flex items-center justify-center text-primary bg-[#F4F7FA] hover:bg-muted text-base font-bold"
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

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Requirement Details / Vessel Notes
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="w-full px-3.5 py-2 bg-[#F4F7FA] border border-border focus:border-accent focus:outline-none text-xs rounded resize-none"
                        rows={2}
                        placeholder="Mention serial numbers, voltage, vessel name/IMO, or special shipping instructions..."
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
