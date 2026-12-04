import { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'
import { getProductBySlug, getAllProductSlugs, getProducts } from "@/lib/server-data"
import ProductDetailContent from './product-detail-content'
import ProductStructuredData from '@/components/seo/product-structured-data'

export const revalidate = 3600

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params

  try {
    const product = await getProductBySlug(slug)

    if (!product) {
      const readableTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
      return {
        title: `${readableTitle} | Tawwakal Automation`,
        description: `Marine and industrial equipment enquiry for ${readableTitle}. Tawwakal Automation.`,
        keywords: [readableTitle, 'Tawwakal Automation', 'marine equipment', 'spare parts'],
      }
    }

    const canonicalSlug = product.slug || slug
    const brandName = product.brandName || product.brand?.name || ''
    const categoryName = product.category?.name || 'Marine & Industrial Equipment'
    const partNumber = product.partNumber || product.modelNumber || product.sku || ''

    const titleParts = []
    if (partNumber && !product.title.includes(partNumber)) {
      titleParts.push(partNumber)
    }
    titleParts.push(product.title)
    if (brandName && !product.title.toLowerCase().includes(brandName.toLowerCase())) {
      titleParts.push(`by ${brandName}`)
    }
    titleParts.push('Tawwakal Automation')

    const title = product.metaTitle || titleParts.join(' | ')

    const description = product.metaDescription || (product.description
      ? (product.description.length > 155
          ? product.description.substring(0, 152) + "..."
          : product.description)
      : `${product.title}${brandName ? ` by ${brandName}` : ''}${partNumber ? ` (Part #${partNumber})` : ''}. Available for express worldwide dispatch from Tawwakal Automation. Request an instant quote.`)

    const ogImage = product.image
      ? (product.image.startsWith('http') ? product.image : `https://tawwakalautomation.com${product.image}`)
      : 'https://tawwakalautomation.com/og-image.png'

    const keywords: string[] = [
      product.title,
      partNumber,
      product.modelNumber,
      product.sku,
      ...(product.keywords || []),
      categoryName,
      brandName,
      'Tawwakal Automation',
      ...(partNumber ? [`${partNumber} price`, `${partNumber} datasheet`, `${partNumber} supplier`] : []),
      'marine spare parts',
      'ship spare parts',
      'industrial automation',
      `${product.title} supplier`,
    ].filter(Boolean)

    return {
      title,
      description,
      keywords,
      alternates: {
        canonical: `https://tawwakalautomation.com/product/${canonicalSlug}`,
      },
      openGraph: {
        title: `${product.title}${brandName ? ` by ${brandName}` : ''} | Tawwakal Automation`,
        description,
        images: [{
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${product.title} - Tawwakal Automation`,
        }],
        url: `https://tawwakalautomation.com/product/${canonicalSlug}`,
        type: 'article',
        siteName: 'Tawwakal Automation',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${product.title} | Tawwakal Automation`,
        description,
        images: [ogImage],
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
    }
  } catch {
    const readableTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    return {
      title: `${readableTitle} | Tawwakal Automation`,
      description: `Marine and industrial equipment enquiry for ${readableTitle}. Tawwakal Automation.`,
      keywords: [readableTitle, 'Tawwakal Automation', 'marine equipment', 'spare parts'],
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

  if (product && product.slug && slug === String(product._id) && slug !== product.slug) {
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
      {product && <ProductStructuredData product={product} slug={canonicalSlug} />}
      <ProductDetailContent
        slug={canonicalSlug}
        initialProduct={product}
        initialRelatedProducts={relatedProducts}
      />
    </>
  )
}
