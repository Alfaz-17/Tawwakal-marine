"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { OrderForm } from "@/components/order-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function MissingPageEnquiry() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const slug = pathname?.match(/^\/product\/([^/]+)\/?$/)?.[1] || ""
  let product = slug
  try { product = decodeURIComponent(slug) } catch { /* Keep the original slug. */ }

  useEffect(() => {
    setOpen(true)
  }, [pathname])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="rounded-xl bg-[#008C95] px-5 py-3 text-sm font-bold text-white hover:bg-[#0B153B]">
          Submit an enquiry
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Request a quote</DialogTitle>
          <DialogDescription>Tell us which part you need and we will check availability.</DialogDescription>
        </DialogHeader>
        <OrderForm mode="modal" productTitle={product || undefined} nameInputId="missing-page-rfq-name" />
      </DialogContent>
    </Dialog>
  )
}
