import { Metadata } from 'next'
import AboutContent from './about-content'

export const metadata: Metadata = {
  title: 'About Us — Marine & Industrial Automation Stockist',
  description: 'Learn about Tawwakal Marine & Automation: global stockist and supplier of industrial and marine automation spare parts based in Bhavnagar, Gujarat, India supporting single-piece and bulk B2B procurement worldwide.',
  keywords: [
    'About Tawwakal Marine',
    'Tawwakal Marine Automation',
    'Alang ship breaking spare parts stockist',
    'Bhavnagar industrial automation exporter',
    'marine equipment supplier India',
    'tested PLC supplier',
    'ship automation sourcing',
    'marine electronics company',
    'Tawwakal Automation',
  ],
  alternates: {
    canonical: 'https://tawwakalautomation.com/about',
  },
  openGraph: {
    title: 'About Tawwakal Marine & Automation | Global Marine & Industrial Stockist',
    description: 'Verified B2B supply partner for marine fleets, industrial plants, and automation engineers worldwide from Alang hub.',
    url: 'https://tawwakalautomation.com/about',
    type: 'website',
    images: [{
      url: 'https://tawwakalautomation.com/og-image.png',
      width: 1200,
      height: 630,
      alt: 'About Tawwakal Marine & Automation - Global Marine & Industrial Stockist',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Tawwakal Marine & Automation | Marine & Industrial Stockist',
    description: 'Direct stockist and global supplier of industrial and marine automation parts from Bhavnagar, Gujarat, India.',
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

export default function AboutPage() {
  return <AboutContent />
}
