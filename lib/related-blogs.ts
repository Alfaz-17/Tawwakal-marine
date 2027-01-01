export function findRelatedBlogs(product: any, blogs: any[]) {
  const normalize = (value: unknown) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const identifiers = [product.partNumber, product.modelNumber, product.sku].map(normalize).filter(v => v.length >= 4)
  const brand = normalize(product.brand?.name || product.brandName)
  const category = normalize(product.category?.name)
  const contains = (text: string, term: string) => Boolean(term) && (` ${text} `).includes(` ${term} `)
  return blogs.map(blog => {
    const title = normalize(blog.title)
    const text = normalize(`${blog.title || ''} ${blog.excerpt || ''} ${blog.content || ''}`)
    const score = identifiers.reduce((n, id) => n + (contains(title, id) ? 8 : contains(text, id) ? 4 : 0), 0)
      + (contains(title, brand) ? 3 : 0) + (contains(title, category) ? 3 : 0)
      + (brand && category && contains(text, brand) && contains(text, category) ? 2 : 0)
    return { blog, score }
  }).filter(item => item.score > 0 && item.blog.slug)
    .sort((a, b) => b.score - a.score).slice(0, 3).map(item => item.blog)
}
