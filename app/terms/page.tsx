import { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumbs from '@/components/seo/breadcrumbs'
import { SITE_CONTENT_UPDATED_ISO, SITE_CONTENT_UPDATED_LABEL } from '@/lib/seo/product-seo'

export const metadata: Metadata = {
  title: 'Terms of Supply & Condition Disclosure',
  description: 'Standard commercial supply terms, condition disclosures, pre-order inspection photos, and worldwide dispatch guidelines with Tawwakal Marine & Automation.',
  alternates: {
    canonical: 'https://tawwakalautomation.com/terms',
  },
}

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Terms of Supply', href: '/terms' }]} />

        <div className="bg-white rounded-3xl p-6 sm:p-12 border border-slate-200/80 shadow-xs">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#008C95]/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#008C95] mb-4">
            <span>Commercial Terms &amp; Condition Disclosure</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-[#0B153B] uppercase tracking-tight mb-6">
            Terms of Supply &amp; Condition Disclosure
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 mb-8 border-b border-slate-100 pb-4">
            Effective &amp; Last Updated: <time dateTime={SITE_CONTENT_UPDATED_ISO}>{SITE_CONTENT_UPDATED_LABEL}</time> · Tawwakal Automation (Bhavnagar / Alang Hub, India)
          </p>

          <div className="space-y-8 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2">
                1. Quotations &amp; Commercial Terms
              </h2>
              <p>
                All equipment is offered on a B2B Request for Quotation (RFQ) basis, with commercial quotations issued per enquiry on Ex-Works (EXW), FOB, or CIF port delivery terms subject to current stock availability.
              </p>
            </section>

            <section>
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2">
                2. Inspection, Testing &amp; Condition Disclosure
              </h2>
                <p>
                Applicable equipment stocked in-house for bench verification is checked prior to release. Where inventory is explicitly listed as <strong>New / Unused Stockist Inventory</strong>, items are offered strictly in New / Unused condition with unedited unit and label photographs shared upon enquiry prior to order confirmation, and are not claimed to be bench-tested, refurbished, factory-sealed, or certified unless explicitly documented in writing.
              </p>
            </section>

            <section>
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2">
                3. Technical Warranty Policy
              </h2>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
                <li><strong className="text-slate-800">Tawwakal Tested / Refurbished Stock (Where Applicable):</strong> Covered only when a warranty term is explicitly stated on the formal quotation and product listing.</li>
                <li><strong className="text-slate-800">New / Unused Stockist Inventory:</strong> Supplied strictly in New / Unused condition with pre-order nameplate and visual photo verification; any warranty, return, or inspection terms are confirmed in writing on your quotation.</li>
                <li><strong className="text-slate-800">Brand New Sealed Equipment:</strong> Covered by standard factory specifications where original OEM seal integrity is explicitly stated.</li>
                <li>Exclusions apply to damage caused by improper vessel power surges, incorrect wiring, or moisture ingress.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2">
                4. Worldwide Air Freight &amp; Dispatch
              </h2>
              <p>
                Dispatch lead times depend on item readiness and final export inspection, confirmed in writing on your quotation. Worldwide courier (DHL, FedEx) and buyer-nominated air freight forwarding are supported in export packaging.
              </p>
            </section>

            <section>
              <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-2">
                5. Inspection &amp; Claims
              </h2>
              <p>
                Any specification discrepancy or transit issue should be reported promptly upon delivery with unboxing photos and nameplate details so our commercial team can review the claim per your formal quotation terms.
              </p>
            </section>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between">
            <Link href="/" className="text-xs font-bold text-[#008C95] hover:underline flex items-center gap-1">
              &larr; Return to Homepage
            </Link>
            <Link href="/contact" className="text-xs font-bold text-slate-600 hover:text-[#008C95]">
              Request a Commercial Quote &rarr;
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

