import { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import CategoryContent from './category-content'
import ItemListStructuredData from '@/components/seo/item-list-structured-data'
import { getCategoryBySlug, getAllCategories, getCategoryProductCounts, getProducts, getAllBlogs } from '@/lib/server-data'
import { CollectionLinks } from '@/components/seo/collection-links'
import { formatCategoryDocumentTitle, getCategorySeoProfile } from '@/lib/seo/category-seo'
import { isDisallowedOtherLabel } from '@/lib/catalog/taxonomy'
import { buildRobotsMetadata } from '@/lib/seo/deployment'

export const revalidate = 300

type Props = {
  params: Promise<{ category: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const decodedCategory = decodeURIComponent(category)

  try {
    const [categoryObj, categoryCounts] = await Promise.all([
      getCategoryBySlug(decodedCategory),
      getCategoryProductCounts(),
    ])
    if (!categoryObj) {
      return {
        title: 'Category Not Found',
        robots: {
          index: false,
          follow: false,
        },
      }
    }

    const categoryCount = categoryCounts[String((categoryObj as any)._id)] || 0
    const canonicalSlug = (categoryObj as any)?.slug || category
    const seoProfile = getCategorySeoProfile(categoryObj as any, canonicalSlug)
    const fullTitle = formatCategoryDocumentTitle(seoProfile.seoTitle)

    const resolvedImg = categoryObj?.image
      ? (categoryObj.image.startsWith('http')
          ? categoryObj.image
          : `https://tawwakalautomation.com${categoryObj.image.startsWith('/categories/') ? categoryObj.image.replace(/\.png$/i, '.webp') : categoryObj.image}`)
      : 'https://tawwakalautomation.com/og-image.png'

    return {
      title: {
        absolute: fullTitle,
      },
      description: seoProfile.metaDescription,
      keywords: seoProfile.keywords,
      alternates: {
        canonical: `https://tawwakalautomation.com/products/${canonicalSlug}`,
      },
      openGraph: {
        title: fullTitle,
        description: seoProfile.metaDescription,
        url: `https://tawwakalautomation.com/products/${canonicalSlug}`,
        type: 'website',
        siteName: 'Tawwakal Marine & Automation',
        images: [{
          url: resolvedImg,
          width: 1200,
          height: 630,
          alt: `${seoProfile.name} - Tawwakal Marine & Automation`,
        }],
      },
      twitter: {
        card: 'summary_large_image',
        title: fullTitle,
        description: seoProfile.metaDescription,
        images: [resolvedImg],
      },
      robots: buildRobotsMetadata(categoryCount > 0),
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
    return categories
      .filter((c: any) => !isDisallowedOtherLabel(c?.slug) && !isDisallowedOtherLabel(c?.name))
      .map((c: any) => ({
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

  const cleanCategories = allCategories
    .filter((c: any) => !isDisallowedOtherLabel(c?.slug) && !isDisallowedOtherLabel(c?.name))
    .map((c: any) => ({
      ...c,
      productCount: categoryCounts[String(c._id)] || 0,
    }))
    .sort((a: any, b: any) => {
      const aSameCore = a.coreCategory === (categoryObj as any).coreCategory ? 1 : 0
      const bSameCore = b.coreCategory === (categoryObj as any).coreCategory ? 1 : 0
      if (bSameCore !== aSameCore) return bSameCore - aSameCore
      return (b.productCount || 0) - (a.productCount || 0)
    })

  const [products, blogs] = await Promise.all([
    getProducts({ categoryId: String((categoryObj as any)._id) }), getAllBlogs(),
  ])
  const seoProfile = getCategorySeoProfile(categoryObj as any, canonicalSlug)

  return (
    <>
      <ItemListStructuredData
        products={products}
        totalCount={products.length}
        asCollectionPage
        description={seoProfile.metaDescription}
        listName={`${seoProfile.h1Heading} - Tawwakal Marine & Automation`}
        listUrl={`https://tawwakalautomation.com/products/${canonicalSlug}`}
      />
      <CategoryContent
        initialProducts={products}
        initialCategory={categoryObj}
        initialAllCategories={cleanCategories}
      />
      <CollectionLinks products={products} blogs={blogs} kind="category" />
    </>
  )
}
