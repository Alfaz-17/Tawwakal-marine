"use client"

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Phone, Mail, MapPin, Send, CheckCircle2, Check } from "lucide-react";
import api from "@/lib/api";

export default function ContactFormSection() {
  const searchParams = useSearchParams();
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const product = searchParams.get("product");
    const partNumber = searchParams.get("partNumber");
    const model = searchParams.get("model");
    const brand = searchParams.get("brand");
    const condition = searchParams.get("condition");
    const destination = searchParams.get("destination");
    if (product || partNumber || model || brand || condition || destination) {
      const parts = [
        product ? `Product: ${product}` : "",
        partNumber ? `Part Number: ${partNumber}` : "",
        model && model !== partNumber ? `Model: ${model}` : "",
        brand ? `Brand: ${brand}` : "",
        condition ? `Condition: ${condition}` : "",
        destination ? `Delivery Port / City: ${destination}` : "",
      ].filter(Boolean);
      setMessage((prev) => (prev ? prev : parts.join("\n")));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedCompany = company.trim();
    const trimmedContact = contact.trim();
    const trimmedMessage = message.trim();

    if (!trimmedCompany || !trimmedContact || !trimmedMessage) {
      setErrorMsg("Please enter your Company Name, Email or Phone, and Requirement Details.");
      setStatus("error");
      return;
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    setStatus("loading");

    try {
      const res = await api.post("/contact", {
        name: trimmedCompany,
        company: trimmedCompany,
        email: isEmail ? trimmedContact : "",
        phone: isEmail ? "" : trimmedContact,
        message: trimmedMessage,
      });

      if (res.status === 200 || res.status === 201) {
        setStatus("success");
        setCompany("");
        setContact("");
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch (error: any) {
      setErrorMsg(error?.response?.data?.error || "");
      setStatus("error");
    }
  };

  return (
    <div className="bg-background">
      <section className="pt-8 sm:pt-10 pb-4 text-center px-4 sm:px-6 max-w-3xl mx-auto">
        <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
          Direct Sales Desk
        </div>
        <h1 className="font-sans font-black text-2xl sm:text-3xl lg:text-4xl text-[#0B153B] uppercase tracking-tight leading-tight mb-2">
          Contact &amp; Quick Enquiry
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Send your company name, contact details, and required part number to check availability and get unit photos.
        </p>
      </section>

      <section className="py-8 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Column First on Mobile for Instant Conversion */}
          <div id="contact-form" className="lg:col-span-7 lg:order-2 scroll-mt-24">
            <div className="bg-white p-5 sm:p-8 rounded-2xl border border-[#CBD5E1] shadow-xs">
              <div className="mb-5 pb-3 border-b border-[#E2E8F0]">
                <h2 className="font-sans text-lg sm:text-xl font-bold text-[#0B153B] uppercase tracking-tight">
                  Send Enquiry
                </h2>
              </div>

              {status === "success" ? (
                <div className="text-center py-10 bg-[#F8FAFC] rounded-xl border border-[#CBD5E1] p-4">
                  <CheckCircle2 className="w-12 h-12 text-[#008C95] mx-auto mb-3" />
                  <h3 className="text-base font-bold text-[#0B153B] uppercase mb-1.5">
                    Enquiry Received
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                    Thank you. Our team will review your requirement and reply shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus("idle")}
                    className="mt-4 px-5 py-2.5 bg-[#008C95] text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-[#0B153B] transition-colors cursor-pointer"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold text-[#0B153B] uppercase tracking-wider block mb-1">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#CBD5E1] focus:border-[#008C95] outline-none bg-[#F8FAFC] focus:bg-white text-sm sm:text-xs rounded-xl transition-colors"
                      placeholder="Your company or buyer name"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#0B153B] uppercase tracking-wider block mb-1">
                      Email or Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#CBD5E1] focus:border-[#008C95] outline-none bg-[#F8FAFC] focus:bg-white text-sm sm:text-xs rounded-xl transition-colors"
                      placeholder="procurement@company.com or +91 98..."
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#0B153B] uppercase tracking-wider block mb-1">
                      Part Number &amp; Requirement Details *
                    </label>
                    <textarea
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#CBD5E1] focus:border-[#008C95] outline-none bg-[#F8FAFC] focus:bg-white text-sm sm:text-xs rounded-xl h-28 resize-none transition-colors"
                      placeholder="Product name, part number, and delivery port / city..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#008C95] hover:bg-[#0B153B] text-white font-bold uppercase tracking-wider text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                    disabled={status === "loading"}
                  >
                    <Send className="w-4 h-4" />
                    <span>{status === "loading" ? "Sending..." : "Send Quick Enquiry"}</span>
                  </button>

                  {status === "error" && (
                    <p className="text-red-600 font-medium text-center text-xs mt-2">
                      {errorMsg || "Unable to send. Please email sales@tawwakalautomation.com or call +91 6356547827."}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Direct Contact Details */}
          <div className="lg:col-span-5 lg:order-1 space-y-3">
            <div className="flex gap-3.5 p-4 rounded-xl bg-white border border-[#CBD5E1]">
              <div className="w-10 h-10 rounded-lg bg-[#0B153B] text-[#00C4D4] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#0B153B] uppercase text-xs mb-0.5">Email Sales Desk</h3>
                <a href="mailto:sales@tawwakalautomation.com" className="text-xs text-[#008C95] hover:underline font-semibold">
                  sales@tawwakalautomation.com
                </a>
              </div>
            </div>

            <div className="flex gap-3.5 p-4 rounded-xl bg-white border border-[#CBD5E1]">
              <div className="w-10 h-10 rounded-lg bg-[#0B153B] text-[#00C4D4] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#0B153B] uppercase text-xs mb-0.5">Phone Desk</h3>
                <a href="tel:+916356547827" className="text-xs text-[#008C95] hover:underline font-semibold">
                  +91 6356547827
                </a>
              </div>
            </div>

            <div className="flex gap-3.5 p-4 rounded-xl bg-white border border-[#CBD5E1]">
              <div className="w-10 h-10 rounded-lg bg-[#0B153B] text-[#00C4D4] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#0B153B] uppercase text-xs mb-0.5">Warehouse &amp; Registered Desk</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Near Alang Ship Breaking Yard Road, Kumbharwada, Bhavnagar, Gujarat 364001, India
                </p>
                <p className="text-[11px] font-semibold text-[#0B153B] mt-1">
                  GSTIN: 24BRHPS1707F1ZY &bull; Worldwide Air Dispatch
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Kumbharwada+Bhavnagar+Gujarat+364001+India"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[11px] font-bold text-[#008C95] hover:underline uppercase tracking-wider mt-1.5"
                >
                  Open Warehouse Location in Maps &rarr;
                </a>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0B153B] text-white">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00C4D4] mb-2">
                Helpful Details to Include:
              </h3>
              <ul className="text-xs text-white/80 space-y-1.5">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#00C4D4] shrink-0" />
                  <span>Manufacturer &amp; exact part / model code</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#00C4D4] shrink-0" />
                  <span>Delivery port or country</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
