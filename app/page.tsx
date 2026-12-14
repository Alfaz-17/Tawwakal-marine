import { Hero } from "@/components/boty/hero"
import { CategorySection } from "@/components/boty/category-section"
import { ProductGrid } from "@/components/boty/product-grid"
import { BrandGrid } from "@/components/boty/brands-grid"
import { EasyBuyingProcess } from "@/components/boty/easy-buying-process"
import { IndustriesServed } from "@/components/boty/industries-served"
import { StockistOverviewSection } from "@/components/boty/stockist-overview-section"
import { FAQSection } from "@/components/boty/faq-section"
import { HomeContactSection } from "@/components/boty/home-contact-section"
import ItemListStructuredData from "@/components/seo/item-list-structured-data"
import {
  getActiveBrands,
  getAllCategories,
  getCategoryProductCounts,
  getFeaturedProductsOrLatest,
  getProductCount,
} from "@/lib/server-data"
import { Metadata } from 'next'

export const revalidate = 3600

export const metadata: Metadata = {
  title: {
    absolute: 'Marine & Industrial Automation Parts Stockist & Supplier | Tawwakal Marine',
  },
  description: 'Global stockist and supplier of new, unused, used, and surplus marine & industrial automation parts from Bhavnagar near Alang, Gujarat, India. Stocked PLCs, HMIs, VFDs, PCBs, Kongsberg, Siemens & ABB ship spares exported worldwide.',
  keywords: [
    'Tawwakal Marine',
    'Tawwakal Marine Automation',
    'Tawwakal Automation',
    'marine and industrial automation parts stockist',
    'marine automation spare parts supplier India',
    'Alang region automation spare parts stockist',
    'Bhavnagar Gujarat marine spares exporter',
    'new unused surplus PLC HMI VFD PCB',
    'ship spare parts supplier',
    'Kongsberg marine automation spares',
    'Siemens S7-300 S7-400 PLC',
    'Danfoss VLT drives ABB switchgear',
    'used industrial automation components',
  ],
  alternates: {
    canonical: 'https://tawwakalautomation.com',
  },
  openGraph: {
    title: 'Marine & Industrial Automation Parts Stockist & Supplier | Tawwakal Marine',
    description: 'Tawwakal Marine: B2B stockist and global supplier of new, unused, used, and surplus marine equipment, ship spare parts, and industrial automation hardware.',
    url: 'https://tawwakalautomation.com',
    type: 'website',
    images: [{
      url: 'https://tawwakalautomation.com/og-image.png',
      width: 1200,
      height: 630,
      alt: 'Tawwakal Marine & Automation - Marine & Industrial Automation Parts Stockist',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Marine & Industrial Automation Parts Stockist | Tawwakal',
    description: 'PLCs, HMIs, VFD drives, PCBs, Kongsberg automation spares, and marine electronics stocked near Alang in Bhavnagar, Gujarat for worldwide B2B dispatch.',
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

export default async function HomePage() {
  const [initialProducts, initialCategories, categoryCounts, initialBrands, totalProductsCount] = await Promise.all([
    getFeaturedProductsOrLatest(8),
    getAllCategories(),
    getCategoryProductCounts(),
    getActiveBrands(),
    getProductCount(),
  ])

  return (
    <main>
      <ItemListStructuredData
        products={initialProducts}
        listName="Tawwakal Marine Featured Equipment & Spares"
        listUrl="https://tawwakalautomation.com/"
      />

      {/* 1. Executive Hero & Capabilities */}
      <Hero />

      {/* 2. Dynamic Product Category Discovery */}
      <CategorySection initialCategories={initialCategories} categoryCounts={categoryCounts} />

      {/* 4. Featured Products & Stock Showcase */}
      <ProductGrid initialProducts={initialProducts} totalProductsCount={totalProductsCount} />

      {/* 5. Supported Manufacturers Directory */}
      <BrandGrid initialBrands={initialBrands} />

      {/* 6. 4-Step Supply & Dispatch Process */}
      <EasyBuyingProcess />

      {/* 8. Commercial Industries Served */}
      <IndustriesServed />

      {/* 8.5 Global Stockist SEO & Scope Overview */}
      <StockistOverviewSection />

      {/* 9. Procurement FAQs (AEO/GEO) */}
      <FAQSection />

      {/* 10. Direct Quick Enquiry Section */}
      <HomeContactSection />
    </main>
  )
}
