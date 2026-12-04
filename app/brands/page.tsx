import { Metadata } from 'next'
import BrandsContent from './brands-content'
import { getAllBrands } from '@/lib/server-data'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'All Industrial & Marine Automation Brands | Tawwakal Marine & Automation',
  description: 'Stockist of genuine spare parts for leading industrial and marine automation brands: Siemens, ABB, Schneider Electric, Danfoss, Omron, Mitsubishi, Furuno, Woodward, and Graviner.',
  keywords: [
    'Tawwakal Marine brands',
    'marine equipment brands',
    'industrial automation manufacturers',
    'Siemens PLC spares',
    'ABB drives stockist',
    'Danfoss VLT distributor India',
    'Schneider Modicon modules',
    'Omron automation stockist',
    'Consilium marine alarm spares',
    'Furuno radar spares',
    'Tawwakal Automation brands',
  ],
  alternates: {
    canonical: 'https://tawwakalautomation.com/brands',
  },
  openGraph: {
    title: 'Industrial & Marine Automation Brands | Tawwakal Automation',
    description: 'Global stockist of verified spare parts across top marine & industrial automation manufacturers. Express worldwide dispatch.',
    url: 'https://tawwakalautomation.com/brands',
    type: 'website',
    images: [{
      url: 'https://tawwakalautomation.com/og-image.png',
      width: 1200,
      height: 630,
      alt: 'Industrial & Marine Automation Brands - Tawwakal Automation',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Industrial & Marine Automation Brands | Tawwakal Automation',
    description: 'Direct stockist of genuine spares from Siemens, ABB, Danfoss, Schneider, Omron, and marine manufacturers.',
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

export default async function BrandsPage() {
  const brands = await getAllBrands()
  return <BrandsContent initialBrands={brands} />
}
