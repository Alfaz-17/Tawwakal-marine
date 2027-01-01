"use client"

import Link from "next/link"
import { FileText } from "lucide-react"
import { ProductImage } from "@/components/common/product-image"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"
import { normalizeProductImageSrc } from "@/lib/product-image"
import { formatProductCondition } from "@/lib/seo/product-seo"

interface ProductCardProps {
  product: {
    _id: string
    slug?: string
    title: string
    image?: string
    images?: string[]
    partNumber?: string
    modelNumber?: string
    sku?: string
    condition?: string
    availability?: string
    brandName?: string
    brand?: {
      name: string
    }
    category?: {
      name: string
      slug?: string
    }
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const { openQuickEnquiry } = useQuickEnquiry()

  const primaryImage =
    normalizeProductImageSrc(product.image) ??
    (Array.isArray(product.images)
      ? product.images.map((img) => normalizeProductImageSrc(img)).find(Boolean) ?? null
      : null)

  const brandName = product.brandName || product.brand?.name || ""
  const partNumber = product.partNumber || product.sku || product.modelNumber || ""
  const conditionLabel = formatProductCondition(product.condition)
  const altText = `${product.title}${partNumber ? ` [${partNumber}]` : ""}${brandName ? ` - ${brandName}` : ""} | Tawwakal Marine`

  const productSlug = product.slug || product._id
  const productHref = `/product/${productSlug}`

  const handleQuickEnquiry = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openQuickEnquiry({
      productId: product._id,
      productTitle: product.title,
      partNumber: partNumber || undefined,
      modelNumber: product.modelNumber || undefined,
      brandName: brandName || undefined,
      conditionLabel,
      availabilityLabel: product.availability === "in-stock" ? "In Stock" : "Available on Request",
      defaultCondition: product.condition,
    })
  }

  return (
    <div className="min-w-0 group flex flex-col h-full bg-white rounded-xl border border-[#CBD5E1] hover:border-[#008C95] hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Product Image */}
      <Link href={productHref} className="aspect-square relative w-full overflow-hidden bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-center">
        <ProductImage
          src={primaryImage}
          alt={altText}
          title={product.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain p-3 sm:p-4 group-hover:scale-105 transition-transform duration-200"
          fallbackClassName="object-contain p-3 pb-8 sm:pb-9"
          showMissingNotice
          missingNoticeVariant="card"
        />
      </Link>

      {/* Product Information */}
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between gap-2">
        <Link href={productHref} className="block space-y-1">
          {/* Brand */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] sm:text-[11px] font-bold tracking-wider text-[#008C95] uppercase truncate">
              {brandName || "OEM Stock"}
            </span>
            {partNumber && (
              <span className="hidden sm:inline-block font-mono text-[10px] font-semibold text-[#0B153B] bg-[#F1F5F9] px-1.5 py-0.5 rounded border border-[#CBD5E1] truncate max-w-[115px]">
                {partNumber}
              </span>
            )}
          </div>

          {/* Product Title */}
          <h3 className="font-sans text-xs sm:text-[13.5px] font-bold text-[#0F172A] group-hover:text-[#008C95] transition-colors line-clamp-2 leading-snug">
            {product.title}
          </h3>

          {/* Condition */}
          <p className="text-[10.5px] text-slate-500 truncate">
            {conditionLabel}
          </p>
        </Link>

        {/* Single Clear Action */}
        <button
          type="button"
          onClick={handleQuickEnquiry}
          className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#0B153B] hover:bg-[#008C95] text-white text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>Get Price &amp; Photos</span>
        </button>
      </div>
    </div>
  )
}
