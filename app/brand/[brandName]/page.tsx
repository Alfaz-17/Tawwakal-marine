import { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import BrandDetailContent from './brand-detail-content'
import ItemListStructuredData from '@/components/seo/item-list-structured-data'
import { getAllBrands, getBrandInfoAndProducts, getAllBlogs } from '@/lib/server-data'
import { CollectionLinks, collectionFacts } from '@/components/seo/collection-links'
import { buildRobotsMetadata } from '@/lib/seo/deployment'

export const revalidate = 300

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
  const shouldIndex = products.length > 0
  const categories = collectionFacts(products).categories.slice(0, 3).map(c => c.name).join(', ')

  const shortTitle = `${displayName} Spare Parts & Equipment | Tawwakal`
  const docTitle = shortTitle.length <= 62 ? shortTitle : `${displayName} Spare Parts | Tawwakal`

  return {
    title: {
      absolute: docTitle,
    },
    description: `Browse ${displayName} ${categories ? categories + ' and other equipment' : 'marine and industrial spare parts'} in the Tawwakal catalog. Request availability, photos and a quote.`,
    keywords: [
      `${displayName} spare parts`,
      `${displayName} stockist India`,
      `${displayName} PLC`,
      `${displayName} VFD drive`,
      `${displayName} automation`,
      `${displayName} marine equipment`,
      'Tawwakal Marine & Automation',
      'surplus industrial parts',
      'marine spare parts stockist',
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${displayName} Spare Parts Stockist & Automation | Tawwakal Marine & Automation`,
      description: `Stocked ${displayName} new, unused & surplus marine and industrial automation spares. Worldwide express air dispatch.`,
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
      title: `${displayName} Spare Parts Stockist & Modules | Tawwakal Marine & Automation`,
      description: `New, unused & surplus ${displayName} automation and marine spares stocked in Bhavnagar, Gujarat for global dispatch.`,
      images: ['https://tawwakalautomation.com/og-image.png'],
    },
    robots: buildRobotsMetadata(shouldIndex),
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

  const decodedParam = decodeURIComponent(brandName)
  if (brandInfo?.name && decodedParam !== brandInfo.name) {
    permanentRedirect(`/brand/${encodeURIComponent(brandInfo.name)}`)
  }

  const displayName =
    brandInfo?.name ||
    decodeURIComponent(brandName).replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
  const canonicalBrandParam = encodeURIComponent(brandInfo?.name || decodeURIComponent(brandName))
  const blogs = await getAllBlogs()

  return (
    <>
      <ItemListStructuredData
        products={products}
        asCollectionPage
        description={`Browse ${displayName} equipment and spare parts in the Tawwakal catalog.`}
        totalCount={products.length}
        listName={`${displayName} Automation & Marine Spares`}
        listUrl={`https://tawwakalautomation.com/brand/${canonicalBrandParam}`}
      />
      <BrandDetailContent initialProducts={products} initialBrandInfo={brandInfo} />
      <CollectionLinks products={products} blogs={blogs} kind="brand" />
    </>
  )
}
