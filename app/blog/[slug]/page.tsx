import { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { getBlogBySlug, getAllBlogs, getProducts } from '@/lib/server-data'
import { findRelatedBlogs } from '@/lib/related-blogs'
import BlogDetailContent from './blog-detail-content'
import BlogStructuredData from '@/components/seo/blog-structured-data'
import { buildRobotsMetadata } from '@/lib/seo/deployment'

export const revalidate = 3600

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  
  try {
    const blog = await getBlogBySlug(slug)
    
    if (!blog) {
      return {
        title: 'Article Not Found',
        robots: {
          index: false,
          follow: false,
        },
      }
    }

    const canonicalSlug = blog.slug || slug
    const canonicalUrl = `https://tawwakalautomation.com/blog/${canonicalSlug}`
    const ogImage = blog.image
      ? (blog.image.startsWith('http') ? blog.image : `https://tawwakalautomation.com${blog.image}`)
      : 'https://tawwakalautomation.com/og-image.png'

    return {
      title: blog.title,
      description: blog.excerpt,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: `${blog.title} | Tawwakal Marine & Automation`,
        description: blog.excerpt,
        images: [{ url: ogImage, width: 1200, height: 630, alt: blog.title }],
        type: 'article',
        publishedTime: blog.date,
        modifiedTime: blog.updatedAt || blog.date,
        url: canonicalUrl,
        siteName: 'Tawwakal Marine & Automation',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${blog.title} | Tawwakal Marine & Automation`,
        description: blog.excerpt,
        images: [ogImage],
      },
      robots: buildRobotsMetadata(true),
    }
  } catch {
    return {
      title: 'Technical Guide',
      robots: {
        index: false,
        follow: true,
      },
    }
  }
}

export async function generateStaticParams() {
  try {
    const blogs = await getAllBlogs()
    return blogs.map((blog: any) => ({
      slug: blog.slug || String(blog._id),
    }))
  } catch (error) {
    console.error('generateStaticParams error in blog page:', error)
    return []
  }
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params
  const blog = await getBlogBySlug(slug)

  if (!blog) {
    notFound()
  }

  if (blog.slug && slug === String(blog._id) && slug !== blog.slug) {
    permanentRedirect(`/blog/${blog.slug}`)
  }

  const canonicalSlug = blog.slug || slug
  const products = await getProducts()
  const relatedProducts = products.filter(product => findRelatedBlogs(product, [blog]).length > 0)
    .slice(0, 8).map((product: any) => ({
      title: product.title, slug: product.slug,
      brand: product.brand?.name || product.brandName,
      category: product.category?.name, categorySlug: product.category?.slug,
    }))

  return (
    <>
      <BlogStructuredData blog={blog} slug={canonicalSlug} />
      <BlogDetailContent blog={blog} relatedProducts={relatedProducts} />
    </>
  )
}
