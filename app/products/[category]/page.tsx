import { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import CategoryContent from './category-content'
import ItemListStructuredData from '@/components/seo/item-list-structured-data'
import { getCategoryBySlug, getAllCategories, getCategoryProductCounts, getProducts } from '@/lib/server-data'

export const revalidate = 3600

type Props = {
  params: Promise<{ category: string }>
}

const categorySeoDescriptions: Record<string, { title: string; description: string; keywords: string[] }> = {
  'plc-systems': {
    title: 'PLC Systems, CPU Modules & PROFIBUS Repeaters Stockist (Siemens, Schneider)',
    description: 'Stockist and supplier of Siemens SIMATIC S7 / DP repeaters, Schneider Modicon PLCs, and marine & industrial control CPU modules dispatched worldwide from Gujarat, India.',
    keywords: ['Siemens SIMATIC DP 6ES7', 'Siemens S7-300 S7-400', 'PROFIBUS repeater', 'industrial PLC stockist India'],
  },
  'controllers': {
    title: 'Controllers, Soft Starters & Motor Management Stockist (Schneider, Allen-Bradley)',
    description: 'Stockist of Schneider Modicon M251 logic controllers, TeSys T PROFIBUS motor controllers, and Allen-Bradley SMC-3 solid-state soft starters with worldwide dispatch.',
    keywords: ['Schneider TM251MESE Modicon M251', 'Schneider LTMR08PFM TeSys T', 'Allen-Bradley 150-C3NBD SMC-3', 'motor controller stockist India'],
  },
  'ac-dc-drives': {
    title: 'Industrial AC & DC Drives Stockist (Lenze 8200 Vector, VFD Inverters)',
    description: 'Stockist and supplier of Lenze 8200 Vector inverters (E82EV751_4C040) and industrial AC/DC variable speed drives stocked in Bhavnagar, Gujarat for worldwide dispatch.',
    keywords: ['Lenze E82EV751_4C040', 'Lenze 8200 Vector drive', 'industrial AC drive stockist', 'variable frequency drive supplier India'],
  },
  'hmi-panels': {
    title: 'HMI Touch Panels & Operator Displays Stockist (Messung Smart Touch)',
    description: 'Stockist of Messung Smart Touch HMI panels (MS-100T-PE, MS-60T-PE / Mitsubishi cross-referenced), Pro-face, and industrial operator displays in Gujarat, India.',
    keywords: ['Messung MS-100T-PE', 'Messung MS-60T-PE', 'Smart Touch HMI panel', 'industrial touch screen stockist'],
  },
  'vfd-inverters': {
    title: 'VFD Drives & Frequency Inverters (Danfoss, ABB, Yaskawa)',
    description: 'Stockist of genuine variable frequency drives including Danfoss VLT, ABB ACS800/ACS550, Yaskawa, and Siemens Sinamics with worldwide delivery.',
    keywords: ['Danfoss VLT inverter', 'ABB ACS800 drive', 'marine VFD supplier', 'variable frequency drive spares'],
  },
  'engine-room-controls': {
    title: 'Engine Room Controls & Alarm Monitoring Systems (AMS)',
    description: 'Marine engine room automation spares, alarm monitoring panels, generator power management modules, and telemetry systems for commercial fleets.',
    keywords: ['marine alarm monitoring system', 'ship engine room controls', 'Kongsberg Norcontrol spares'],
  },
  'marine-radar': {
    title: 'Marine Radar Systems, Scanners & Navigation Spares',
    description: 'Furuno, JRC, and Sperry Marine radar displays, magnetrons, transceivers, and ARPA bridge navigation electronics shipped worldwide.',
    keywords: ['Furuno marine radar', 'Sperry Marine VisionMaster', 'JRC radar parts', 'ship navigation electronics'],
  },
  'oil-mist-detectors': {
    title: 'Oil Mist Detectors (OMD) — Graviner, Schaller, Daihatsu',
    description: 'Genuine crankcase oil mist detector sensors, control heads, and measuring tubes (Graviner Mark 5/Mark 6, Schaller Visatron) with global air freight.',
    keywords: ['Graviner Mark 6 OMD', 'oil mist detector spares', 'Schaller Visatron', 'marine engine protection'],
  },
  'circuit-breakers': {
    title: 'Circuit Breakers & Switchgear (ABB, Siemens, Schneider)',
    description: 'Industrial & marine molded case (MCCB), air circuit breakers (ACB), and vacuum switchgear ready for immediate worldwide dispatch.',
    keywords: ['ABB circuit breaker', 'marine air circuit breaker', 'Siemens switchgear', 'Schneider MCCB'],
  },
  'marine-fire-alarms': {
    title: 'Marine Fire Alarm Systems & Smoke Detectors (Consilium, Salwico)',
    description: 'Consilium Salwico, Tyco, and Apollo marine fire detection loops, optical smoke detectors, heat sensors, and addressable fire control panels.',
    keywords: ['Consilium Salwico fire alarm', 'marine smoke detector', 'ship fire alarm panel'],
  },
  'kongsberg-marine-automation': {
    title: 'Kongsberg Marine Automation Spares (RCU-502, RTB-420, RMP-420, RHUB-200-5)',
    description: 'New / Unused Kongsberg RCU-502, RTB-420, RDIOR-420, RMP-420, RHUB-200-5, RSER-200 modules & operator keyboards. Quick B2B RFQ.',
    keywords: ['Kongsberg RCU-502', 'Kongsberg RTB-420', 'Kongsberg RDIOR-420', 'Kongsberg RMP-420', 'Kongsberg RHUB-200-5', 'Kongsberg RSER-200'],
  },
  'watch-cabin-units': {
    title: 'Watch Cabin Unit (WCU) Displays — New / Unused Marine Alarm Panels',
    description: '15 pcs New / Unused Watch Cabin Unit displays available from Tawwakal Marine & Automation. Request photos, specs & B2B quote.',
    keywords: ['Watch Cabin Unit display', 'WCU display marine', 'ship cabin alarm unit'],
  },
  'network-switches': {
    title: 'HP A3600 & Industrial Network Switches — New / Unused Stock',
    description: 'New / Unused HP A3600 switches (8 pcs) and marine/industrial Ethernet hardware for legacy control networks. Request specs & quote.',
    keywords: ['HP A3600 switch', 'HPE 3600 series spare', 'industrial network switch'],
  },
  'pcb-boards': {
    title: 'Industrial & Marine Electronic PCB Boards — Stock Inventory (218 Pcs)',
    description: '218 pcs New / Unused industrial and marine electronic PCB boards stocked by Tawwakal Automation. Request photos & quick quotation.',
    keywords: ['marine PCB boards', 'industrial electronic circuit boards', 'PCB board surplus'],
  },
  'mtl-intrinsic-safety-modules': {
    title: 'MTL Intrinsic Safety Modules — 500 Pcs New / Unused Stock',
    description: '500 pcs New / Unused MTL intrinsic safety isolators & modules in stock for B2B procurement. Request SKU list & quick quote.',
    keywords: ['MTL modules', 'MTL intrinsic safety', 'Eaton MTL barriers', 'hazardous area isolators'],
  },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const decodedCategory = decodeURIComponent(category)

  try {
    const categoryObj = await getCategoryBySlug(decodedCategory)
    if (!categoryObj) {
      return {
        title: 'Category Not Found',
        robots: {
          index: false,
          follow: false,
        },
      }
    }

    const canonicalSlug = (categoryObj as any)?.slug || category
    const categoryName = categoryObj?.name || decodedCategory.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
    const catProducts = await getProducts({ categoryId: String((categoryObj as any)._id), limit: 1 })
    const hasProducts = catProducts.length > 0
    const seoMeta = categorySeoDescriptions[canonicalSlug] || categorySeoDescriptions[decodedCategory.toLowerCase()]

    const title = seoMeta?.title
      ? seoMeta.title
      : `${categoryName} Stockist & Supplier — ${(categoryObj as any)?.coreCategory || 'Marine & Industrial'} Spares`
    const categoryDesc = String((categoryObj as any)?.description || '').trim()
    const description =
      seoMeta?.description ||
      (categoryDesc
        ? `${categoryName}: ${categoryDesc} Global B2B supply & express dispatch by Tawwakal Marine & Automation.`
        : `Global supplier and stockist of genuine ${categoryName} (${(categoryObj as any)?.coreCategory || 'Marine & Industrial Automation'}) spare parts with worldwide express air dispatch.`)
    const keywords = [
      categoryName,
      `${categoryName} supplier`,
      `${categoryName} stockist`,
      `${categoryName} spare parts`,
      ...(seoMeta?.keywords || []),
      'Tawwakal Automation',
      'marine automation spares',
      'industrial equipment India',
    ]

    const resolvedImg = categoryObj?.image
      ? (categoryObj.image.startsWith('http')
          ? categoryObj.image
          : `https://tawwakalautomation.com${categoryObj.image.startsWith('/categories/') ? categoryObj.image.replace(/\.png$/i, '.webp') : categoryObj.image}`)
      : 'https://tawwakalautomation.com/og-image.png'

    return {
      title,
      description,
      keywords,
      alternates: {
        canonical: `https://tawwakalautomation.com/products/${canonicalSlug}`,
      },
      openGraph: {
        title: `${title} | Tawwakal Marine & Automation`,
        description,
        url: `https://tawwakalautomation.com/products/${canonicalSlug}`,
        type: 'website',
        siteName: 'Tawwakal Marine & Automation',
        images: [{
          url: resolvedImg,
          width: 1200,
          height: 630,
          alt: `${categoryName} - Tawwakal Marine & Automation`,
        }],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${title} | Tawwakal Marine & Automation`,
        description,
        images: [resolvedImg],
      },
      robots: {
        index: hasProducts,
        follow: true,
        googleBot: {
          index: hasProducts,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
    }
  } catch {
    const categoryName = decodedCategory.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
    return {
      title: categoryName,
      description: `Equipment and spare parts for ${categoryName} from Tawwakal Marine & Automation.`,
    }
  }
}

export async function generateStaticParams() {
  try {
    const categories = await getAllCategories()
    return categories.map((c: any) => ({
      category: c.slug || String(c._id),
    }))
  } catch (error) {
    console.error('generateStaticParams error in category page:', error)
    return []
  }
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params
  const [categoryObj, allCategories, categoryCounts] = await Promise.all([
    getCategoryBySlug(category),
    getAllCategories(),
    getCategoryProductCounts(),
  ])

  if (!categoryObj) {
    notFound()
  }

  const canonicalSlug = (categoryObj as any)?.slug || category
  if ((categoryObj as any)?.slug && category !== (categoryObj as any).slug) {
    permanentRedirect(`/products/${(categoryObj as any).slug}`)
  }

  const hasCountMap = Object.keys(categoryCounts).length > 0
  const activeCategories = hasCountMap
    ? allCategories.filter((c: any) => c._id && (categoryCounts[String(c._id)] || 0) > 0)
    : allCategories

  const products = await getProducts({ categoryId: String((categoryObj as any)._id) })
  const categoryName = (categoryObj as any)?.name || decodeURIComponent(category).replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())

  return (
    <>
      <ItemListStructuredData
        products={products}
        listName={`${categoryName} - Tawwakal Marine & Automation`}
        listUrl={`https://tawwakalautomation.com/products/${canonicalSlug}`}
      />
      <CategoryContent
        initialProducts={products}
        initialCategory={categoryObj}
        initialAllCategories={activeCategories}
      />
    </>
  )
}
