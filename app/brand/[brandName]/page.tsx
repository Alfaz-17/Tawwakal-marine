import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BrandDetailContent from './brand-detail-content'
import ItemListStructuredData from '@/components/seo/item-list-structured-data'
import { getAllBrands, getBrandInfoAndProducts } from '@/lib/server-data'

export const revalidate = 3600

type Props = {
  params: Promise<{ brandName: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brandName } = await params
  const { brandInfo, products } = await getBrandInfoAndProducts(brandName)
  const decodedBrand = decodeURIComponent(brandName).replace(/-/g, ' ')
  const displayName =
    brandInfo?.name || decodedBrand.replace(/\b\w/g, (l: string) => l.toUpperCase())

  if (!brandInfo && products.length === 0) {
    return {
      title: 'Brand Not Found',
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  const canonicalBrandParam = encodeURIComponent(brandInfo?.name || decodeURIComponent(brandName))
  const canonicalUrl = `https://tawwakalautomation.com/brand/${canonicalBrandParam}`
  const shouldIndex = Boolean(brandInfo || products.length > 0)

  return {
    title: `${displayName} Spare Parts, Drives & Modules`,
    description: `Global stockist and exporter of genuine ${displayName} marine and industrial automation spare parts: PLCs, HMIs, VFD drives, and control modules with express worldwide dispatch.`,
    keywords: [
      `${displayName} spare parts`,
      `${displayName} PLC`,
      `${displayName} VFD drive`,
      `${displayName} automation`,
      `${displayName} marine equipment`,
      'Tawwakal Marine & Automation',
      'surplus industrial parts',
      'marine spare parts supplier',
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${displayName} Spare Parts & Industrial Automation | Tawwakal Marine & Automation`,
      description: `Verified ${displayName} automation and marine spares in stock. Express worldwide air dispatch.`,
      url: canonicalUrl,
      type: 'website',
      siteName: 'Tawwakal Marine & Automation',
      images: [{
        url: 'https://tawwakalautomation.com/og-image.png',
        width: 1200,
        height: 630,
        alt: `${displayName} Automation & Marine Spares - Tawwakal Marine & Automation`,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayName} Spare Parts, Drives & Modules | Tawwakal Marine & Automation`,
      description: `Tested ${displayName} automation and marine spares in stock. Express worldwide dispatch.`,
      images: ['https://tawwakalautomation.com/og-image.png'],
    },
    robots: {
      index: shouldIndex,
      follow: true,
      googleBot: {
        index: shouldIndex,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}

export async function generateStaticParams() {
  try {
    const brands = await getAllBrands()
    return brands.map((b: any) => ({
      brandName: encodeURIComponent(b.name),
    }))
  } catch (error) {
    console.error('generateStaticParams error in brand page:', error)
    return []
  }
}

export default async function BrandPage({ params }: Props) {
  const { brandName } = await params
  const { brandInfo, products } = await getBrandInfoAndProducts(brandName)

  if (!brandInfo && products.length === 0) {
    notFound()
  }

  const displayName =
    brandInfo?.name ||
    decodeURIComponent(brandName).replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
  const canonicalBrandParam = encodeURIComponent(brandInfo?.name || decodeURIComponent(brandName))

  return (
    <>
      <ItemListStructuredData
        products={products}
        listName={`${displayName} Automation & Marine Spares`}
        listUrl={`https://tawwakalautomation.com/brand/${canonicalBrandParam}`}
      />
      <BrandDetailContent initialProducts={products} initialBrandInfo={brandInfo} />
    </>
  )
}
