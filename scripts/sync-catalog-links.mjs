import nextEnv from '@next/env'
import mongoose from 'mongoose'

nextEnv.loadEnvConfig(process.cwd())
if (!process.env.DB_URI) throw new Error('DB_URI is required')
const apply = process.argv.includes('--apply')
const key = value => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ')
const slugify = value => key(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
try {
  await mongoose.connect(process.env.DB_URI, { serverSelectionTimeoutMS: 10000 })
  const db = mongoose.connection.db
  const products = db.collection('products'), brands = db.collection('brands'), categories = db.collection('categories')
  const [bs, cs, ps] = await Promise.all([brands.find().toArray(), categories.find().toArray(), products.find().toArray()])
  const brandMap = new Map(bs.map(b => [key(b.name), b]))
  const categoryMap = new Map(cs.map(c => [key(c.name), c]))
  const brandIds = new Set(bs.map(b => String(b._id))), categoryIds = new Set(cs.map(c => String(c._id)))
  const counts = { products: ps.length, brandsCreated: 0, categoriesCreated: 0, productsLinked: 0, missingCategoryName: 0 }
  for (const p of ps) {
    const changes = {}
    if (!brandIds.has(String(p.brand))) {
      const name = String(p.brandName || '').trim()
      if (name) {
        let brand = brandMap.get(key(name))
        if (!brand) {
          brand = { _id: new mongoose.Types.ObjectId(), name, createdAt: new Date(), updatedAt: new Date() }
          if (apply) await brands.insertOne(brand)
          brandMap.set(key(name), brand)
          counts.brandsCreated++
        }
        changes.brand = brand._id
      }
    }
    if (!categoryIds.has(String(p.category))) {
      const name = String(p.categoryName || (typeof p.category === 'string' && !mongoose.isValidObjectId(p.category) ? p.category : '')).trim()
      if (name && slugify(name)) {
        let category = categoryMap.get(key(name)) || cs.find(c => c.slug === slugify(name))
        if (!category) {
          category = { _id: new mongoose.Types.ObjectId(), name, slug: slugify(name), division: 'both', coreCategory: 'Industrial Automation', createdAt: new Date(), updatedAt: new Date() }
          if (apply) await categories.insertOne(category)
          categoryMap.set(key(name), category)
          cs.push(category)
          counts.categoriesCreated++
        }
        changes.category = category._id
      } else counts.missingCategoryName++
    }
    if (Object.keys(changes).length) {
      counts.productsLinked++
      if (apply) await products.updateOne({ _id: p._id }, { $set: changes })
    }
  }
  console.log(JSON.stringify({ mode: apply ? 'applied' : 'preview', ...counts }, null, 2))
} finally { await mongoose.disconnect() }
