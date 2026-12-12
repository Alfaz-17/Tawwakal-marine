import { Hero } from "@/components/boty/hero"
import { CategorySection } from "@/components/boty/category-section"
import { ProductGrid } from "@/components/boty/product-grid"
import { WhyChooseUs } from "@/components/boty/why-choose-us"
import { BrandGrid } from "@/components/boty/brands-grid"
import { AboutSection } from "@/components/boty/about-section"
import { GlobalCustomers } from "@/components/boty/global-customers"
import { FAQSection } from "@/components/boty/faq-section"
import { HomeContactSection } from "@/components/boty/home-contact-section"
import ItemListStructuredData from "@/components/seo/item-list-structured-data"
import { getAllBrands, getAllCategories, getFeaturedProductsOrLatest, getProductCount } from "@/lib/server-data"
import { Metadata } from 'next'

export const revalidate = 3600

export const metadata: Metadata = {
  title: {
    absolute: 'Tawwakal Marine & Automation | Global Marine Equipment, Ship Spares & Industrial Automation',
  },
  description: 'Tawwakal Marine & Automation is a global stockist and supplier of marine equipment, ship spare parts, and industrial automation hardware in Gujarat, India. New / unused & verified-condition PLCs, HMIs, VFD drives, Kongsberg spares, and navigation electronics.',
  keywords: [
    'Tawwakal Marine',
    'Tawwakal Marine Automation',
    'Tawwakal Marine Bhavnagar',
    'Tawwakal Automation',
    'marine equipment supplier',
    'ship spare parts',
    'industrial automation products',
    'electrical components',
    'marine PLC systems',
    'Siemens S7-300',
    'Danfoss VLT drives',
    'Pro-face HMI',
    'marine engineering supplies',
    'B2B automation exporter India'
  ],
  alternates: {
    canonical: 'https://tawwakalautomation.com',
  },
  openGraph: {
    title: 'Tawwakal Marine & Automation | Global Marine Equipment & Ship Spares',
    description: 'Tawwakal Marine: B2B supplier of marine equipment, ship spare parts, industrial automation products, and electrical/mechanical components.',
    url: 'https://tawwakalautomation.com',
    type: 'website',
    images: [{
      url: 'https://tawwakalautomation.com/og-image.png',
      width: 1200,
      height: 630,
      alt: 'Tawwakal Marine & Automation - Global Marine Equipment & Industrial Automation',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tawwakal Marine & Automation | Marine Equipment & Ship Spares',
    description: 'PLCs, HMIs, VFD drives, Kongsberg automation spares, and marine electronics in stock in Gujarat, India for worldwide B2B dispatch.',
    images: ['https://tawwakalautomation.com/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default async function HomePage() {
  const [initialProducts, initialCategories, initialBrands, totalProductsCount] = await Promise.all([
    getFeaturedProductsOrLatest(8),
    getAllCategories(),
    getAllBrands(),
    getProductCount(),
  ])

  return (
    <main>
      <ItemListStructuredData
        products={initialProducts}
        listName="Tawwakal Marine Featured Equipment & Spares"
        listUrl="https://tawwakalautomation.com/"
      />

      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Shop by Categories */}
      <CategorySection initialCategories={initialCategories} />

      {/* 3. Featured Products & Equipment */}
      <ProductGrid initialProducts={initialProducts} totalProductsCount={totalProductsCount} />

      {/* 4. Why Choose Us */}
      <WhyChooseUs />

      {/* 5. Brands & Technology Platforms */}
      <BrandGrid initialBrands={initialBrands} />

      {/* 6. About Tawwakal Marine */}
      <AboutSection />

      {/* 7. Client Testimonials & Global Reach */}
      <GlobalCustomers />

      {/* 8. Frequently Asked Questions */}
      <FAQSection />

      {/* 9. Request a Quote / Contact */}
      <HomeContactSection />
    </main>
  )
}
