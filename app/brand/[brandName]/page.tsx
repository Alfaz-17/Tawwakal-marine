import { Metadata } from 'next'
import BrandDetailContent from './brand-detail-content'
import ItemListStructuredData from '@/components/seo/item-list-structured-data'
import { getAllBrands, getBrandInfoAndProducts } from '@/lib/server-data'

export const revalidate = 3600

type Props = {
  params: Promise<{ brandName: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brandName } = await params
  const decodedBrand = decodeURIComponent(brandName).replace(/-/g, ' ')
  const displayName = decodedBrand.replace(/\b\w/g, l => l.toUpperCase())

  return {
    title: `${displayName} Spare Parts, Drives & Modules | Tawwakal Automation`,
    description: `Global stockist and exporter of genuine ${displayName} marine and industrial automation spare parts: PLCs, HMIs, VFD drives, and control modules with express worldwide dispatch.`,
    keywords: [
      `${displayName} spare parts`,
      `${displayName} PLC`,
      `${displayName} VFD drive`,
      `${displayName} automation`,
      `${displayName} marine equipment`,
      'Tawwakal Automation',
      'surplus industrial parts',
      'marine spare parts supplier',
    ],
    alternates: {
      canonical: `https://tawwakalautomation.com/brand/${brandName}`,
    },
    openGraph: {
      title: `${displayName} Spare Parts & Industrial Automation | Tawwakal Automation`,
      description: `Verified ${displayName} automation and marine spares in stock. Express worldwide air dispatch.`,
      url: `https://tawwakalautomation.com/brand/${brandName}`,
      type: 'website',
      siteName: 'Tawwakal Automation',
      images: [{
        url: 'https://tawwakalautomation.com/og-image.png',
        width: 1200,
        height: 630,
        alt: `${displayName} Automation & Marine Spares - Tawwakal Automation`,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayName} Spare Parts, Drives & Modules | Tawwakal Automation`,
      description: `Tested ${displayName} automation and marine spares in stock. Express worldwide dispatch.`,
      images: ['https://tawwakalautomation.com/og-image.png'],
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
  const displayName =
    brandInfo?.name ||
    decodeURIComponent(brandName).replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())

  return (
    <>
      <ItemListStructuredData
        products={products}
        listName={`${displayName} Automation & Marine Spares`}
        listUrl={`https://tawwakalautomation.com/brand/${brandName}`}
      />
      <BrandDetailContent initialProducts={products} initialBrandInfo={brandInfo} />
    </>
  )
}
