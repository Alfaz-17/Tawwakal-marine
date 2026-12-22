"use client"

import { useState, useEffect, useMemo } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Search, ChevronRight, ShieldCheck, Globe, FileText } from "lucide-react"
import api from "@/lib/api"
import { MarineLoader } from "@/components/common/marine-loader"
import { motion, AnimatePresence } from "framer-motion"
import { ProductCard } from "@/components/product-card"
import Breadcrumbs from "@/components/seo/breadcrumbs"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"

interface CategoryContentProps {
  initialProducts?: any[]
  initialCategory?: any
  initialAllCategories?: any[]
}

export default function CategoryContent({
  initialProducts,
  initialCategory,
  initialAllCategories,
}: CategoryContentProps) {
  const { openQuickEnquiry, setActivePageContext } = useQuickEnquiry()
  const params = useParams()
  const categorySlug = params.category as string

  const hasInitial = Array.isArray(initialProducts) && Array.isArray(initialAllCategories)
  const [products, setProducts] = useState<any[]>(initialProducts || [])
  const [categoryInfo, setCategoryInfo] = useState<any>(initialCategory || null)
  const [allCategories, setAllCategories] = useState<any[]>(initialAllCategories || [])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(!hasInitial)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

  useEffect(() => {
    setCurrentPage(1)
    setSearchTerm("")
  }, [categorySlug])

  useEffect(() => {
    if (hasInitial) {
      setProducts(initialProducts || [])
      setCategoryInfo(initialCategory || null)
      setAllCategories(initialAllCategories || [])
      setLoading(false)
      return
    }

    let isMounted = true
    const fetchData = async () => {
      try {
        setLoading(true)
        const [categoriesRes, productsRes] = await Promise.all([
          api.get("/categories"),
          api.get(`/products?category=${categorySlug}`)
        ])

        if (!isMounted) return

        let foundCategory: any = null
        if (Array.isArray(categoriesRes.data)) {
          setAllCategories(categoriesRes.data)
          foundCategory = categoriesRes.data.find((c: any) =>
            c.slug === categorySlug || c._id === categorySlug
          )
          setCategoryInfo(foundCategory)
        }

        if (Array.isArray(productsRes.data)) {
          setProducts(productsRes.data)
          if (!foundCategory && productsRes.data.length > 0 && productsRes.data[0].category) {
            setCategoryInfo(productsRes.data[0].category)
          }
        }
      } catch (error) {
        console.error("Error fetching category data:", error)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchData()
    return () => { isMounted = false }
  }, [categorySlug, hasInitial, initialProducts, initialCategory, initialAllCategories])

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const qCompact = q.replace(/[^a-z0-9]/g, "")
    if (!q) return products
    return products.filter((product) =>
      product.title?.toLowerCase().includes(q) ||
      product.partNumber?.toLowerCase().includes(q) ||
      product.modelNumber?.toLowerCase().includes(q) ||
      product.brandName?.toLowerCase().includes(q) ||
      product.description?.toLowerCase().includes(q) ||
      product.sku?.toLowerCase().includes(q) ||
      (qCompact.length >= 3 && (
        String(product.partNumber || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(qCompact) ||
        String(product.modelNumber || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(qCompact) ||
        String(product.title || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(qCompact)
      )) ||
      (Array.isArray(product.keywords) && product.keywords.some((kw: string) => kw?.toLowerCase().includes(q)))
    )
  }, [products, searchTerm])

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredProducts.slice(start, start + itemsPerPage)
  }, [filteredProducts, currentPage])

  const categoryName = categoryInfo?.name || decodeURIComponent(categorySlug).replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())

  useEffect(() => {
    const q = searchTerm.trim()
    setActivePageContext(
      q
        ? {
            productTitle: q,
            partNumber: /\d/.test(q) ? q : undefined,
            source: 'search',
          }
        : {
            productTitle: categoryName,
            source: 'category',
          }
    )
  }, [searchTerm, categoryName, setActivePageContext])
  const normalizedSlug = String(categoryInfo?.slug || categorySlug).toLowerCase()
  const categoryGuides: Record<string, { intro: string; prompt: string }> = {
    'plc-systems': { intro: 'Find listed programmable logic controllers, PLC CPUs and related control modules. Match the full manufacturer part number before requesting a quote.', prompt: 'For a PLC enquiry, send the complete CPU or module part number and a clear nameplate photo. Include the quantity and delivery destination.' },
    'hmi-panels': { intro: 'Browse listed HMI panels and operator displays. Check the full model code and suffix against your existing panel before asking for a quotation.', prompt: 'For an HMI enquiry, send the full model number, a nameplate photo and the quantity required. Add the delivery destination.' },
    'vfd-inverters': { intro: 'Browse listed variable frequency drives and inverters. Use the complete drive model code from the nameplate so the requested unit can be identified accurately.', prompt: 'For a VFD enquiry, send the complete model code and nameplate photo. Include quantity and delivery destination.' },
    'ac-dc-drives': { intro: 'Browse listed AC and DC drives by manufacturer and model. Confirm the complete model code and suffix when requesting a quotation.', prompt: 'For a drive enquiry, send the full model number, nameplate photo, quantity and delivery destination.' },
    'controllers': { intro: 'Browse listed controllers and control units. Use the exact manufacturer part number to help identify the requested model.', prompt: 'For a controller enquiry, send the full part number and nameplate photo, plus quantity and delivery destination.' },
    'servo-drives': { intro: 'Browse listed servo drives and amplifiers. Share the complete model code so the requested drive can be checked against your requirement.', prompt: 'For a servo drive enquiry, send the model number, nameplate photo, quantity and delivery destination.' },
    'servo-motors': { intro: 'Browse listed servo motors and feedback equipment. Include the complete model code when asking about a specific replacement.', prompt: 'For a servo motor enquiry, send the complete model number and nameplate photo, plus quantity and delivery destination.' },
    'io-modules': { intro: 'Browse listed I/O modules and expansion equipment. Check the exact series and module code against your controller documentation.', prompt: 'For an I/O enquiry, send the module part number and a photo of its label. Include quantity and delivery destination.' },
    'circuit-breakers': { intro: 'Browse listed circuit breakers and switchgear. Include the full model and rating information visible on the device nameplate.', prompt: 'For a switchgear enquiry, send the complete model code and clear rating/nameplate photos, plus quantity and delivery destination.' },
    'industrial-computers': { intro: 'Browse listed industrial computers and IPC equipment. Share the complete model code and configuration details shown on the unit label.', prompt: 'For an IPC enquiry, send the full model number and label photo. Include quantity and delivery destination.' },
    'contactors': { intro: 'Browse listed contactors, overload relays and motor control equipment. Use the full model code and rating shown on the device.', prompt: 'For a contactor or relay enquiry, send its complete model and rating details, quantity and delivery destination.' },
    'detectors': { intro: 'Browse listed detectors and proximity sensing equipment by exact part number. Share the label details to help identify the right variant.', prompt: 'For a sensor enquiry, send the full part number and label photo, plus quantity and delivery destination.' },
    'indicators': { intro: 'Browse listed indicators and digital panel instruments. Include the exact model code when requesting a quotation.', prompt: 'For an indicator enquiry, send the model number, label photo, quantity and delivery destination.' },
    'meters': { intro: 'Browse listed meters and panel instruments. Share the exact model code and any visible range or rating information.', prompt: 'For a meter enquiry, send the complete part number and rating details, plus quantity and delivery destination.' },
    'recorders': { intro: 'Browse listed chart recorders, digital recorders and data loggers. Use the full model number to identify the requested unit.', prompt: 'For a recorder enquiry, send the complete model code and label photo, quantity and delivery destination.' },
    'scanners': { intro: 'Browse listed scanners and optical reading equipment. Include the exact part number and model suffix in your enquiry.', prompt: 'For a scanner enquiry, send the complete model number and label photo, quantity and delivery destination.' },
    'power-supplies': { intro: 'Browse listed industrial power supplies and related units. Match the exact model code and electrical ratings to your requirement.', prompt: 'For a power supply enquiry, send the model number and rating/nameplate photo, plus quantity and delivery destination.' },
    'transmitters': { intro: 'Browse listed pressure and level transmitters. Share the full model number and nameplate details so the required variant can be identified.', prompt: 'For a transmitter enquiry, send the complete part number and nameplate photo, quantity and delivery destination.' },
    'sensors': { intro: 'Browse listed industrial sensors and pickups. Use the complete model number and label details when asking about a replacement.', prompt: 'For a sensor enquiry, send the full model number and label photo, quantity and delivery destination.' },
    'adapters': { intro: 'Browse listed adapters and interface modules. Check the exact model and interface type against your equipment documentation.', prompt: 'For an interface module enquiry, send the full part number and photos of the label and connectors, plus quantity and delivery destination.' },
    'amplifiers': { intro: 'Browse listed amplifiers and signal conditioning equipment by exact model number. Share the device label when asking for a quote.', prompt: 'For an amplifier enquiry, send the complete model number and label photo, quantity and delivery destination.' },
    'transistors': { intro: 'Browse listed power transistor and IGBT modules. Include the complete component number and package markings in your enquiry.', prompt: 'For a power module enquiry, send clear photos of all markings and the full part number, plus quantity and delivery destination.' },
    'cables-connectors': { intro: 'Browse listed cables and industrial connectors. Include the exact connector or cable part number and required quantity.', prompt: 'For a cable or connector enquiry, send the part number and connector photos, plus quantity and delivery destination.' },
    'control-valves': { intro: 'Browse listed control valves and actuators by exact model number. Share the unit label and relevant model details when requesting a quote.', prompt: 'For a valve or actuator enquiry, send the full model number and clear label photos, plus quantity and delivery destination.' },
    'solenoid-valves': { intro: 'Browse listed solenoid valves by exact manufacturer part number. Include the model code and any markings visible on the unit.', prompt: 'For a solenoid valve enquiry, send the full part number and label photo, plus quantity and delivery destination.' },
    'pcb-boards': { intro: 'Browse listed electronic PCB boards by manufacturer and part number. Send photos of the board markings and connectors to help identify the requested assembly.', prompt: 'For a PCB enquiry, send clear photos of the board, all visible part numbers and connectors, plus quantity and delivery destination.' },
    'mtl-intrinsic-safety-modules': { intro: 'Browse listed intrinsic safety modules by exact manufacturer part number. Confirm the model code and required quantity in your enquiry.', prompt: 'For an intrinsic safety module enquiry, send the full part number and label photo, plus quantity and delivery destination.' },
  }
  const guide = categoryGuides[normalizedSlug]
  const categoryIntro = guide?.intro || `Browse the ${categoryName.toLowerCase()} products listed on this page. Enquire using the exact manufacturer part number so we can check your requirement.`
  const enquiryPrompt = guide?.prompt || `For a ${categoryName.toLowerCase()} enquiry, send the complete part number, a clear nameplate or label photo, quantity and delivery destination.`
  const faqItems = [
    { question: `How do I enquire about ${categoryName.toLowerCase()}?`, answer: enquiryPrompt },
    { question: `What information should I send for a ${categoryName.toLowerCase()} stock check?`, answer: 'Send the complete manufacturer part number, a clear photo of the nameplate or product label, required quantity and delivery destination. If the code has a suffix, include it.' },
    { question: `Can you confirm the condition and warranty for a ${categoryName.toLowerCase()} item?`, answer: 'Ask us to confirm the condition and warranty for the specific item in the quotation before placing an order.' },
    { question: `Can you confirm whether a listed item is compatible with my equipment?`, answer: 'Share the equipment model, full part number and relevant nameplate details. Confirm technical compatibility against the manufacturer documentation for your equipment before ordering.' },
  ]

  if (loading) return <MarineLoader />

  return (
    <main className="min-h-screen pb-16">
      {/* Category Hero Header */}
      <div className="pt-8 sm:pt-10 pb-4 text-center relative overflow-hidden bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.2em] uppercase text-accent mb-2">
            <span>Category Scope</span>
          </div>
          <h1 className="font-sans font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-primary uppercase leading-tight mb-2 max-w-4xl mx-auto">
            {categoryName}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {categoryIntro}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <Breadcrumbs items={[
          { label: 'Products', href: '/products' },
          { label: categoryName, href: `/products/${categorySlug}` },
        ]} />

        {/* Search within category */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E2E8F0] shadow-2xs mt-4 mb-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={`Search within ${categoryName.toLowerCase()}...`}
              className="w-full pl-9 pr-3.5 py-2 bg-[#FAF8F5]/60 border border-[#E2E8F0] focus:border-[#008C95] focus:bg-white outline-none text-xs font-medium rounded-xl transition-colors"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <p className="text-xs text-muted-foreground font-semibold">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} listed in {categoryName}
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6 min-h-[350px]">
          <AnimatePresence mode="popLayout">
            {currentItems.map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.2) }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16 border border-dashed border-[#E2E8F0] rounded-2xl bg-white p-6 sm:p-8 mt-6">
            <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase mb-2">
              No Specific Items Found in {categoryName}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mb-5">
              Check our incoming warehouse stock or send your required model or part number directly to our team.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openQuickEnquiry({
                  productTitle: `${categoryName} Enquiry`,
                  defaultNotes: `Category: ${categoryName}\nRequired Part Number / Model:\nDelivery Location:`,
                })}
                className="px-5 py-2.5 bg-[#008C95] hover:bg-[#007077] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
              >
                Send Quick Enquiry
              </button>
              <Link href="/products" className="px-5 py-2.5 border border-[#E2E8F0] text-[#0B153B] text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-[#FAF8F5] transition-colors">
                All Products
              </Link>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2 flex-wrap">
            <button
              onClick={() => { setCurrentPage(prev => Math.max(1, prev - 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-[#E2E8F0] text-xs font-bold uppercase rounded-xl hover:bg-[#0B153B] hover:text-white disabled:opacity-30 transition-colors"
            >
              Prev
            </button>
            <div className="flex items-center gap-1 flex-wrap justify-center">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setCurrentPage(i + 1); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className={`w-9 h-9 flex items-center justify-center text-xs font-bold rounded-xl transition-colors ${
                    currentPage === i + 1 ? "bg-[#008C95] text-white" : "border border-[#E2E8F0] hover:bg-muted"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() => { setCurrentPage(prev => Math.min(totalPages, prev + 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-[#E2E8F0] text-xs font-bold uppercase rounded-xl hover:bg-[#0B153B] hover:text-white disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        )}

        {/* Category enquiry guidance */}
        <div className="mt-12 p-6 sm:p-8 bg-gradient-to-br from-[#F8FAFC] to-[#EDF6FC] border border-[#CBD5E1] rounded-3xl shadow-sm">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0095A8] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#0095A8]" />
              <span>NEED A PART NUMBER CHECK?</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#061D45] uppercase tracking-tight mb-3">
              Ask about a {categoryName} requirement
            </h2>
            <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed mb-4">
              {enquiryPrompt}
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#061D45]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0095A8]" /> Share a clear product or nameplate photo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#0095A8]" /> Enquire for availability and a quote
              </span>
              <button
                type="button"
                onClick={() => openQuickEnquiry({
                  productTitle: `${categoryName} Enquiry`,
                  defaultNotes: `Category: ${categoryName}\nRequired Part Number / Model:\nDelivery Location:`,
                })}
                className="inline-flex items-center gap-1.5 text-[#0095A8] hover:underline cursor-pointer"
              >
                <FileText className="w-4 h-4" /> Send Quick Enquiry &rarr;
              </button>
            </div>
          </div>
        </div>

        <section className="mt-10 max-w-4xl" aria-labelledby="category-faq-heading">
          <h2 id="category-faq-heading" className="text-lg sm:text-xl font-black text-[#061D45] mb-4">Frequently asked questions</h2>
          <div className="space-y-3">
            {faqItems.map((item) => (
              <details key={item.question} className="group rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
                <summary className="cursor-pointer list-none pr-6 text-sm font-bold text-[#0B153B] marker:hidden">{item.question}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqItems.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }).replace(/</g, '\\u003c') }} />
        </section>

        {/* Other Categories Links */}
        {allCategories.length > 1 && (
          <div className="mt-12 pt-8 border-t border-[#E2E8F0]">
            <h2 className="text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-wider mb-4">
              Other Equipment Categories
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {allCategories
                .filter(c => (c.slug || c._id) !== categorySlug)
                .slice(0, 8)
                .map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/products/${cat.slug || cat._id}`}
                    className="flex items-center justify-between p-3.5 bg-white border border-[#E2E8F0] hover:border-[#008C95] rounded-2xl transition-colors group shadow-2xs"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B153B] group-hover:text-[#008C95] transition-colors truncate">
                      {cat.name}
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-[#008C95] shrink-0 transition-colors" />
                  </Link>
                ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
