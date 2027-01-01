import { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { getProductBySlug, getAllProductSlugs, getRelatedProducts, getAllBlogs } from "@/lib/server-data"
import { findRelatedBlogs } from '@/lib/related-blogs'
import ProductDetailContent from './product-detail-content'
import ProductStructuredData from '@/components/seo/product-structured-data'
import {
  SITE_URL,
  buildProductImageSeoEntries,
  buildProductMetaDescription,
  buildProductSeoTitle,
  getProductCanonicalUrl,
  isProductIndexable,
} from '@/lib/seo/product-seo'
import { getProductGalleryImages } from '@/lib/product-image'
import { buildRobotsMetadata } from '@/lib/seo/deployment'

export const revalidate = 300

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params

  try {
    const product = await getProductBySlug(slug)

    if (!product) {
      return {
        title: 'Product Not Found',
        description: 'The requested equipment record could not be found in our active catalogue.',
        robots: {
          index: false,
          follow: false,
        },
      }
    }

    const canonicalSlug = product.slug || slug
    const canonicalUrl = getProductCanonicalUrl(product, canonicalSlug)
    const brandName = product.brandName || product.brand?.name || ''
    const categoryName = product.category?.name || 'Marine & Industrial Equipment'
    const partNumber = product.partNumber || product.modelNumber || product.sku || ''
    const indexable = isProductIndexable(product) && product.noindex !== true

    const publicSeoProduct = product.seoApproved ? product : { ...product, metaTitle: '', metaDescription: '' }
    const title = buildProductSeoTitle(publicSeoProduct)
    const ogTitle = typeof title === 'string'
      ? (/tawwakal/i.test(title) ? title : `${title} | Tawwakal Marine & Automation`)
      : title.absolute
    const description = product.seoApproved && product.metaDescription ? buildProductMetaDescription(product) : buildProductMetaDescription(publicSeoProduct)
    const pageKeywords = Array.from(new Set([
      ...(Array.isArray(product.keywords) ? product.keywords : []),
      ...(Array.isArray(product.alternatePartNumbers) ? product.alternatePartNumbers : []),
      brandName ? `${brandName} ${partNumber}`.trim() : '',
      partNumber,
      categoryName,
    ].map((k) => String(k || '').trim()).filter(Boolean))).slice(0, 14)

    const imageEntries = buildProductImageSeoEntries(product, canonicalSlug, getProductGalleryImages(product))
    const ogImages =
      imageEntries.length > 0
        ? imageEntries.map((entry) => ({
            url: entry.url,
            width: 1200,
            height: 900,
            alt: entry.alt,
          }))
        : [
            {
              url: `${SITE_URL}/og-image.png`,
              width: 1200,
              height: 630,
              alt: `${product.title}${partNumber ? ` (${partNumber})` : ''} - Tawwakal Marine & Automation`,
            },
          ]

    return {
      title,
      description,
      ...(pageKeywords.length > 0 ? { keywords: pageKeywords } : {}),
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: ogTitle,
        description,
        images: ogImages,
        url: canonicalUrl,
        type: 'website',
        siteName: 'Tawwakal Marine & Automation',
      },
      twitter: {
        card: 'summary_large_image',
        title: ogTitle,
        description,
        images: [ogImages[0].url],
      },
      robots: buildRobotsMetadata(indexable),
    }
  } catch {
    return {
      title: 'Equipment Details',
      robots: {
        index: false,
        follow: true,
      },
    }
  }
}

export async function generateStaticParams() {
  try {
    const slugs = await getAllProductSlugs()
    return slugs.map((slug: string) => ({ slug }))
  } catch (error) {
    console.error('generateStaticParams error in product page:', error)
    return []
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  if (product.slug && slug !== product.slug) {
    permanentRedirect(`/product/${product.slug}`)
  }

  const [relatedProducts, blogs] = await Promise.all([getRelatedProducts(product, 8), getAllBlogs()])
  const relatedBlogs = findRelatedBlogs(product, blogs).map(({ title, slug }: any) => ({ title, slug }))

  const canonicalSlug = product?.slug || slug

  return (
    <>
      <ProductStructuredData product={product} slug={canonicalSlug} />
      <ProductDetailContent
        slug={canonicalSlug}
        initialProduct={product}
        initialRelatedProducts={relatedProducts}
        relatedBlogs={relatedBlogs}
      />
    </>
  )
}
