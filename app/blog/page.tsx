import { Metadata } from 'next'
import BlogContent from './blog-content'
import { getAllBlogs } from '@/lib/server-data'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Marine & Industrial Automation Blog | Tawwakal Automation',
  description: 'Technical insights, troubleshooting guides, PLC replacement articles, and marine automation maintenance guidelines from Tawwakal Automation engineering team.',
  keywords: [
    'marine automation blog',
    'industrial automation guides',
    'PLC troubleshooting',
    'VFD drive maintenance',
    'ship automation maintenance',
  ],
  alternates: {
    canonical: 'https://tawwakalautomation.com/blog',
  },
  openGraph: {
    title: 'Marine & Industrial Automation Blog | Tawwakal Automation',
    description: 'Technical guides, maintenance insights, and spare parts sourcing articles for marine fleets and industrial plants.',
    url: 'https://tawwakalautomation.com/blog',
    type: 'website',
    images: [{
      url: 'https://tawwakalautomation.com/og-image.png',
      width: 1200,
      height: 630,
      alt: 'Tawwakal Automation Technical Blog & Guides',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Marine & Industrial Automation Blog | Tawwakal Automation',
    description: 'Expert technical guides on marine and industrial automation equipment maintenance and sourcing.',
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

export default async function BlogPage() {
  const blogs = await getAllBlogs()
  return <BlogContent initialBlogs={blogs} />
}
