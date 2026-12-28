"use client"

import React, { useState } from "react"
import { Send, CheckCircle2 } from "lucide-react"
import api from "@/lib/api"

export function HomeContactSection() {
  const [company, setCompany] = useState("")
  const [contact, setContact] = useState("")
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")

    const trimmedCompany = company.trim()
    const trimmedContact = contact.trim()
    const trimmedMessage = message.trim()

    if (!trimmedCompany || !trimmedContact || !trimmedMessage) {
      setErrorMsg("Please fill in your company name, email or phone, and part details.")
      setStatus("error")
      return
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact)
    setStatus("loading")

    try {
      const res = await api.post("/contact", {
        name: trimmedCompany,
        company: trimmedCompany,
        email: isEmail ? trimmedContact : "",
        phone: isEmail ? "" : trimmedContact,
        message: trimmedMessage,
      })

      if (res.status === 200 || res.status === 201) {
        setStatus("success")
        setCompany("")
        setContact("")
        setMessage("")
      } else {
        setStatus("error")
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error || "")
      setStatus("error")
    }
  }

  return (
    <section className="py-12 sm:py-16 bg-[#0B153B] text-white" id="contact">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6 sm:mb-8">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#00C4D4] mb-1.5">
            Easy Enquiry
          </div>
          <h2 className="font-sans font-black text-2xl sm:text-3xl text-white uppercase tracking-tight">
            Need Any Marine or Industrial Part?
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-white/75 max-w-lg mx-auto">
            Just tell us what you need along with your phone number or email. We will reply with price and stock status.
          </p>
        </div>

        <div className="p-5 sm:p-7 rounded-2xl bg-[#0F1E4D] border border-white/15 shadow-lg">
          {status === "success" ? (
            <div className="text-center py-8 bg-[#0B153B] rounded-xl border border-[#008C95]/40 p-4">
              <CheckCircle2 className="w-11 h-11 text-[#00C4D4] mx-auto mb-2.5" />
              <h3 className="text-base font-bold text-white uppercase">Enquiry Sent</h3>
              <p className="text-xs text-slate-300 max-w-sm mx-auto mt-1">
                We received your enquiry and will get back to you shortly.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-4 px-5 py-2 bg-[#008C95] text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-[#00767E] transition-colors cursor-pointer"
              >
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-200 uppercase tracking-wider block mb-1">
                    Your Name or Company *
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Your name or company"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-white/20 focus:border-[#00C4D4] bg-[#0B153B] text-white placeholder:text-slate-400 outline-none text-sm sm:text-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-200 uppercase tracking-wider block mb-1">
                    Phone, WhatsApp or Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="email@company.com or +91..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-white/20 focus:border-[#00C4D4] bg-[#0B153B] text-white placeholder:text-slate-400 outline-none text-sm sm:text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-200 uppercase tracking-wider block mb-1">
                  Product Name, Part Number &amp; Quantity *
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter product name or part number, quantity, and your city/country"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-white/20 focus:border-[#00C4D4] bg-[#0B153B] text-white placeholder:text-slate-400 outline-none text-sm sm:text-xs resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full py-3 px-4 rounded-xl bg-[#008C95] hover:bg-[#00767E] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{status === "loading" ? "Sending..." : "Send Enquiry"}</span>
              </button>

              {status === "error" && (
                <p className="text-red-300 text-xs text-center font-medium">
                  {errorMsg || "Unable to send. Please email sales@tawwakalautomation.com."}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
