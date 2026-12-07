import { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { getProductBySlug, getAllProductSlugs, getProducts } from "@/lib/server-data"
import ProductDetailContent from './product-detail-content'
import ProductStructuredData from '@/components/seo/product-structured-data'
import {
  SITE_URL,
  buildProductMetaDescription,
  buildProductSeoTitle,
  getProductCanonicalUrl,
  isProductIndexable,
} from '@/lib/seo/product-seo'
import { getProductGalleryImages } from '@/lib/product-image'

export const revalidate = 3600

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
    const indexable = isProductIndexable(product)

    const title = buildProductSeoTitle(product)
    const ogTitle = typeof title === 'string' ? `${title} | Tawwakal Marine & Automation` : title.absolute
    const description = buildProductMetaDescription(product)

    const firstProductImage = getProductGalleryImages(product)[0]
    const ogImage = firstProductImage
      ? (firstProductImage.startsWith('http') ? firstProductImage : `${SITE_URL}${firstProductImage}`)
      : `${SITE_URL}/og-image.png`

    const keywords: string[] = Array.from(
      new Set(
        [
          product.title,
          partNumber,
          product.modelNumber,
          product.sku,
          ...(product.keywords || []),
          categoryName,
          brandName,
          ...(partNumber ? [`${partNumber} supplier`, `${partNumber} spare part`] : []),
          'Tawwakal Marine & Automation',
        ].filter(Boolean)
      )
    )

    return {
      title,
      description,
      keywords,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: ogTitle,
        description,
        images: [{
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${product.title}${partNumber ? ` (${partNumber})` : ''} - Tawwakal Marine & Automation`,
        }],
        url: canonicalUrl,
        type: 'website',
        siteName: 'Tawwakal Marine & Automation',
      },
      twitter: {
        card: 'summary_large_image',
        title: ogTitle,
        description,
        images: [ogImage],
      },
      robots: {
        index: indexable,
        follow: true,
        googleBot: {
          index: indexable,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      },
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

  if (product.slug && slug === String(product._id) && slug !== product.slug) {
    permanentRedirect(`/product/${product.slug}`)
  }

  let relatedProducts: any[] = []
  if (product?.category?._id) {
    const sameCategory = await getProducts({ categoryId: String(product.category._id), limit: 8 })
    relatedProducts = sameCategory.filter((p: any) => String(p._id) !== String(product._id)).slice(0, 4)
  }

  const canonicalSlug = product?.slug || slug

  return (
    <>
      <ProductStructuredData product={product} slug={canonicalSlug} />
      <ProductDetailContent
        slug={canonicalSlug}
        initialProduct={product}
        initialRelatedProducts={relatedProducts}
      />
    </>
  )
}
