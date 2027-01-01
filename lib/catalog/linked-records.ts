import { Brand, Category } from '@/lib/models'
import { normalizeSlugToken } from '@/lib/catalog/taxonomy'

export async function findOrCreateBrand(rawName: string) {
  const name = String(rawName || '').trim().replace(/\s+/g, ' ')
  if (!name) return null
  const existing = await Brand.findOne({ name }).collation({ locale: 'en', strength: 2 })
  return existing || await Brand.create({ name })
}

export async function findOrCreateCategory(name: string, classification: { coreCategory: string; division: string }) {
  const slug = normalizeSlugToken(name)
  if (!slug) return null
  return await Category.findOneAndUpdate(
    { slug },
    { $setOnInsert: { name: name.trim().replace(/-/g, ' '), slug, ...classification } },
    { upsert: true, new: true, runValidators: true }
  )
}
