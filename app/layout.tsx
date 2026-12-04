import React from "react"
import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Plus_Jakarta_Sans, Syne } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { FloatingWhatsappButton } from "@/components/common/floating-whatsapp-button"
import { AuthProvider } from "@/components/contexts/auth-context"
import StructuredData from "@/components/seo/structured-data"
import { AiChatWidget } from "@/components/chat/ai-chat-widget"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
})

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["700", "800"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL('https://tawwakalautomation.com'),
  title: {
    default: 'Tawwakal Marine & Automation | Marine Equipment & Industrial Automation Supplier',
    template: '%s | Tawwakal Marine & Automation'
  },
  description: 'Tawwakal Marine (Tawwakal Automation) is a global stockist & exporter of marine equipment, ship spare parts, and industrial automation based in Bhavnagar / Alang. Tested PLCs, HMIs, VFD drives, circuit breakers, and navigation electronics with express worldwide dispatch.',
  keywords: [
    'Tawwakal Marine',
    'Tawwakal Marine Automation',
    'Tawwakal Marine Bhavnagar',
    'Tawwakal Marine Alang',
    'Tawwakal Automation',
    'marine equipment supplier',
    'ship spare parts supplier',
    'industrial automation products',
    'marine automation spare parts',
    'Alang ship breaking spare parts',
    'Siemens PLC spares',
    'ABB drives stockist',
    'Danfoss marine inverters',
    'used tested industrial electronics',
    'ship automation exporter India',
    'Bhavnagar automation stockist',
    'marine navigation equipment'
  ],
  authors: [{ name: 'Tawwakal Automation', url: 'https://tawwakalautomation.com' }],
  creator: 'Tawwakal Automation',
  publisher: 'Tawwakal Automation',
  category: 'Industrial & Marine Automation Equipment',
  alternates: {
    canonical: 'https://tawwakalautomation.com',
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
  verification: {
    google: 'googlecc41f5fb723cc252',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://tawwakalautomation.com',
    siteName: 'Tawwakal Automation',
    title: 'Tawwakal Automation | Marine & Industrial Equipment Supplier',
    description: 'B2B stockist & global exporter of marine and industrial automation parts: PLCs, HMIs, VFD drives, sensors, and marine electronics sourced directly from Alang hub.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Tawwakal Automation - Global Marine & Industrial Automation Stockist',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tawwakal Automation | Marine & Industrial Equipment Supplier',
    description: 'Global B2B supplier of verified marine equipment, ship spares, and industrial automation electronics.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/icon.png?v=3', sizes: '512x512', type: 'image/png' },
      { url: '/icon-192.png?v=3', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.ico?v=3', sizes: 'any' },
    ],
    shortcut: '/icon.png?v=3',
    apple: [
      { url: '/apple-icon.png?v=3', sizes: '180x180', type: 'image/png' },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: '#0B153B',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${syne.variable}`}>
      <head>
        <link rel="icon" href="/icon.png?v=3" type="image/png" sizes="32x32 48x48 192x192 512x512" />
        <link rel="shortcut icon" href="/favicon.ico?v=3" />
        <link rel="apple-touch-icon" href="/apple-icon.png?v=3" />
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      <body className="font-sans antialiased bg-background text-foreground">
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', ${JSON.stringify(gaMeasurementId)});
              `}
            </Script>
          </>
        )}
        <StructuredData />
        <AuthProvider>
          <Header />
          <div className="flex flex-col min-h-screen">
            {children}
          </div>
          <Footer />
          <FloatingWhatsappButton />
          <AiChatWidget />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
