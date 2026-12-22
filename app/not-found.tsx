import Link from 'next/link'
import { ArrowLeft, Search } from 'lucide-react'
import { OrderForm } from '@/components/order-form'

export const metadata = {
  title: 'Page Not Found (404) | Tawwakal Automation',
  description: 'The requested page could not be found. Search our catalog or send a quick enquiry for marine equipment, PLCs, drives, and industrial automation spares.',
  robots: {
    index: false,
    follow: true,
  },
}

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-[#F8FAFC] px-4 py-12 sm:py-16">
      <div className="max-w-2xl w-full text-center space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#008C95]/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#008C95] mb-4">
            <span>Error 404 · Page Not Found</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-[#0B153B] uppercase tracking-tight mb-3">
            Part or Page Unavailable
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            The requested link may have moved or is not listed under this URL. Search by part number below or send a quick enquiry and we will check our warehouse stock for you.
          </p>
        </div>

        {/* Direct Part Number Search */}
        <form action="/products" method="get" className="max-w-md mx-auto flex gap-2">
          <input
            type="text"
            name="q"
            placeholder="Search by Part Number, Model or Brand..."
            className="flex-1 min-w-0 px-4 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#008C95] focus:outline-none rounded-xl text-xs sm:text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B153B] hover:bg-[#008C95] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>

        {/* Direct Lead Capture Right on 404 */}
        <div className="max-w-md mx-auto bg-white border border-[#CBD5E1] rounded-2xl p-5 sm:p-6 text-left shadow-xs">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B153B] mb-1">
            Looking for a specific spare part?
          </h2>
          <p className="text-[11px] text-slate-500 mb-3">
            Submit your contact details and required part number to check unlisted warehouse stock.
          </p>
          <OrderForm mode="inline" nameInputId="not-found-rfq-name" />
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold uppercase tracking-wider text-[#008C95]">
          <Link href="/products" className="hover:underline">
            Browse All Products
          </Link>
          <span className="text-slate-300">·</span>
          <Link href="/" className="inline-flex items-center gap-1 text-[#0B153B] hover:text-[#008C95]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Homepage
          </Link>
        </div>
      </div>
    </div>
  )
}
