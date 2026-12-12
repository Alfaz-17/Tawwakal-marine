import { Metadata } from 'next'
import { Suspense } from 'react'
import ProductsContent from './products-content'
import { MarineLoader } from '@/components/common/marine-loader'
import ItemListStructuredData from '@/components/seo/item-list-structured-data'
import { getAllCategories, getProductCount, getProducts } from '@/lib/server-data'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Marine & Industrial Automation Equipment Catalog',
  description: 'Browse marine and industrial automation spare parts stocked and supplied by Tawwakal Marine: PLCs, HMIs, VFD inverters, Kongsberg modules, and ship spares with worldwide dispatch.',
  keywords: [
    'Tawwakal Marine',
    'Tawwakal Marine Automation',
    'marine spare parts catalog',
    'industrial automation catalog',
    'PLC modules in stock',
    'VFD inverters supplier',
    'marine radar systems',
    'HMI operator panels',
    'circuit breakers',
    'marine electronics stockist',
    'Tawwakal Automation inventory',
  ],
  alternates: {
    canonical: 'https://tawwakalautomation.com/products',
  },
  openGraph: {
    title: 'Marine & Industrial Automation Equipment Catalog | Tawwakal Marine',
    description: 'Explore verified automation hardware: PLCs, drives, control units, and marine electronics with express global shipping.',
    url: 'https://tawwakalautomation.com/products',
    type: 'website',
    images: [{
      url: 'https://tawwakalautomation.com/og-image.png',
      width: 1200,
      height: 630,
      alt: 'Tawwakal Marine & Automation Product Catalog',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Marine & Industrial Automation Products | Tawwakal Marine',
    description: 'Browse PLCs, drives, Kongsberg modules, and marine spares for single-piece or bulk B2B quotation.',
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

export default async function ProductsPage() {
  const [products, categories, totalCount] = await Promise.all([
    getProducts({ limit: 36 }),
    getAllCategories(),
    getProductCount(),
  ])

  return (
    <>
      <ItemListStructuredData
        products={products}
        totalCount={totalCount}
        listName="Tawwakal Marine & Automation Equipment Catalog"
        listUrl="https://tawwakalautomation.com/products"
      />
      <Suspense fallback={<MarineLoader />}>
        <ProductsContent
          initialProducts={products}
          initialCategories={categories}
          initialTotalCount={totalCount}
        />
      </Suspense>
    </>
  )
}
