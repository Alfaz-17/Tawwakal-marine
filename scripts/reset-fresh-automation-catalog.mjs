/**
 * Resets MongoDB categories & products to a 100% clean, fresh 3-sector Automation catalog
 * and imports all 4 verified CSV batches (`pilot-research-candidates.csv` + Batches 2-4 = 650 SKUs).
 *
 * Preserves: Admin `users`, Customer `orders`, `blogs`, and `settings` (NEVER deleted).
 * Replaces: `categories`, `products`, `stockrecords`, `supplieroffers` (plus upserts OEM `brands`).
 *
 * Usage:
 *   node scripts/reset-fresh-automation-catalog.mjs                  # Dry-run preview (no DB writes)
 *   node scripts/reset-fresh-automation-catalog.mjs --reset-catalog  # Clean reset + 24 published + 650 CSV rows (= 674)
 *   node scripts/reset-fresh-automation-catalog.mjs --reset-catalog --batches-only  # Clean reset + ONLY 650 CSV rows
 */
import dns from 'node:dns';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { parseMasterCatalogueCsv } from '../lib/catalog/csv.ts';
import {
  isDisallowedOtherLabel,
  NON_AUTOMATION_CATEGORY_SLUGS,
  resolveAutomationClassification,
} from '../lib/catalog/taxonomy.ts';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Non-fatal if OS/sandbox restricts custom DNS servers
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const RESET_CATALOG = process.argv.includes('--reset-catalog');
const BATCHES_ONLY = process.argv.includes('--batches-only');
const HELP = process.argv.includes('--help') || process.argv.includes('-h');

const BATCH_FILES = [
  'catalog/pilot-research-candidates.csv',
  'catalog/priority-automation-batch2.csv',
  'catalog/priority-automation-batch3.csv',
  'catalog/priority-automation-batch4.csv',
];

function readMongoUri() {
  if (process.env.DB_URI?.trim()) return process.env.DB_URI.trim();
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error(`.env file not found at ${envPath} and DB_URI is not set in environment`);
  }
  const envText = fs.readFileSync(envPath, 'utf8');
  const dbMatch = envText.match(/^\s*(?:DB_URI|MONGODB_URI)\s*=\s*(.+)$/m);
  if (!dbMatch?.[1]) {
    throw new Error('DB_URI missing in .env');
  }
  return dbMatch[1].trim().replace(/^["']|["']$/g, '');
}

export function loadSeedDataModule() {
  const requireFromRoot = createRequire(path.join(ROOT_DIR, 'package.json'));
  const ts = requireFromRoot('typescript');
  const loadTs = (absPath) => {
    const src = fs.readFileSync(absPath, 'utf8');
    const out = ts.transpileModule(src, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    }).outputText;
    const mod = { exports: {} };
    const fn = new Function('exports', 'require', 'module', out);
    fn(
      mod.exports,
      (id) => {
        if (id.startsWith('@/')) {
          return loadTs(path.join(ROOT_DIR, `${id.slice(2)}.ts`));
        }
        throw new Error(`Unexpected require inside ${absPath}: ${id}`);
      },
      mod
    );
    return mod.exports;
  };
  return loadTs(path.join(ROOT_DIR, 'lib/seed-data.ts'));
}

export function loadAndValidateBatches(seedData) {
  const validCatSlugs = new Set((seedData.categories || []).map((c) => String(c.slug).toLowerCase()));
  const seenParts = new Set();
  const seenSlugs = new Set();

  if (!BATCHES_ONLY) {
    for (const p of seedData.products || []) {
      if (p.partNumber) seenParts.add(String(p.partNumber).trim().toLowerCase());
      if (p.slug) seenSlugs.add(String(p.slug).trim().toLowerCase());
    }
  }

  const allCsvRows = [];
  for (const relPath of BATCH_FILES) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing required batch CSV: ${absPath}`);
    }
    const content = fs.readFileSync(absPath, 'utf8');
    const parsed = parseMasterCatalogueCsv(content);
    if (parsed.errors.length > 0) {
      throw new Error(`CSV parse errors in ${relPath}: ${JSON.stringify(parsed.errors.slice(0, 3))}`);
    }
    for (let i = 0; i < parsed.rows.length; i++) {
      const row = parsed.rows[i];
      const catSlug = String(row.categorySlug || '').trim().toLowerCase();
      if (!catSlug || !validCatSlugs.has(catSlug) || NON_AUTOMATION_CATEGORY_SLUGS.has(catSlug) || isDisallowedOtherLabel(catSlug)) {
        throw new Error(`${relPath} row ${i + 2} (${row.partNumber}): invalid categorySlug "${row.categorySlug}"`);
      }
      const pKey = String(row.partNumber || '').trim().toLowerCase();
      const sKey = String(row.slug || '').trim().toLowerCase();
      if (pKey && seenParts.has(pKey)) {
        throw new Error(`${relPath} row ${i + 2}: duplicate partNumber "${row.partNumber}"`);
      }
      if (sKey && seenSlugs.has(sKey)) {
        throw new Error(`${relPath} row ${i + 2}: duplicate slug "${row.slug}"`);
      }
      if (pKey) seenParts.add(pKey);
      if (sKey) seenSlugs.add(sKey);
      allCsvRows.push({ ...row, _batchFile: relPath });
    }
  }

  return allCsvRows;
}

export async function main() {
  if (HELP) {
    console.log(
      'Usage: node scripts/reset-fresh-automation-catalog.mjs [--reset-catalog] [--batches-only]\n' +
        '  Default mode     : Dry-run validation + current DB inventory preview (zero DB writes)\n' +
        '  --reset-catalog  : Wipe old categories/products/stockrecords/supplieroffers and load fresh clean catalog\n' +
        '  --batches-only   : Skip the 24 live published seed products and insert ONLY the 650 CSV batch products'
    );
    return;
  }

  const seedData = loadSeedDataModule();
  const csvRows = loadAndValidateBatches(seedData);
  const seedCats = seedData.categories || [];
  const seedBrands = seedData.brands || [];
  const seedProducts = BATCHES_ONLY ? [] : seedData.products || [];

  console.log('Validated clean local catalog payload:');
  console.log(`  - Target clean categories : ${seedCats.length} (3 core automation sectors only)`);
  console.log(`  - Target published seed   : ${seedProducts.length} products`);
  console.log(`  - Target CSV batches 1-4  : ${csvRows.length} products (using CSV status or published)`);
  console.log(`  - Target fresh total      : ${seedProducts.length + csvRows.length} products\n`);

  const uri = readMongoUri();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;

  const catsCol = db.collection('categories');
  const prodsCol = db.collection('products');
  const brandsCol = db.collection('brands');
  const stockCol = db.collection('stockrecords');
  const offersCol = db.collection('supplieroffers');
  const usersCol = db.collection('users');
  const ordersCol = db.collection('orders');
  const blogsCol = db.collection('blogs');

  const [curCats, curProds, curBrands, curUsers, curOrders, curBlogs, statusBreakdown] = await Promise.all([
    catsCol.countDocuments({}),
    prodsCol.countDocuments({}),
    brandsCol.countDocuments({}),
    usersCol.countDocuments({}),
    ordersCol.countDocuments({}),
    blogsCol.countDocuments({}),
    prodsCol
      .aggregate([{ $group: { _id: { $ifNull: ['$status', 'published(legacy)'] }, count: { $sum: 1 } } }])
      .toArray(),
  ]);

  console.log(`Current MongoDB State (${RESET_CATALOG ? 'RESETTING CATALOG' : 'DRY-RUN PREVIEW'}):`);
  console.log(`  - Existing categories : ${curCats}`);
  console.log(`  - Existing products   : ${curProds} -> ${JSON.stringify(statusBreakdown)}`);
  console.log(`  - Existing brands     : ${curBrands}`);
  console.log(`  - Preserved collections (NEVER deleted): users=${curUsers}, orders=${curOrders}, blogs=${curBlogs}`);

  if (!RESET_CATALOG) {
    console.log('\nDry-run complete. No database changes were made.');
    console.log('To wipe old categories/products and load the fresh catalog, run:');
    console.log('  node scripts/reset-fresh-automation-catalog.mjs --reset-catalog');
    await mongoose.disconnect();
    return;
  }

  // 1. Wipe ONLY catalog-specific collections (never touch users, orders, blogs, settings)
  await Promise.all([
    catsCol.deleteMany({}),
    prodsCol.deleteMany({}),
    stockCol.deleteMany({}),
    offersCol.deleteMany({}),
  ]);
  console.log('\nCleared old categories, products, stockrecords, and supplieroffers.');

  // 2. Insert 37 clean 3-sector automation categories
  const now = new Date();
  const catDocs = seedCats.map((c) => ({
    ...c,
    createdAt: now,
    updatedAt: now,
  }));
  await catsCol.insertMany(catDocs);
  const insertedCats = await catsCol.find({}).toArray();
  const catBySlug = new Map();
  const catByName = new Map();
  for (const c of insertedCats) {
    if (c.slug) catBySlug.set(String(c.slug).toLowerCase(), c);
    if (c.name) catByName.set(String(c.name).toLowerCase(), c);
  }
  console.log(`Inserted ${insertedCats.length} clean automation categories.`);

  // 3. Ensure all OEM Brands (seed + batches) exist cleanly without wiping existing logos
  const existingBrands = await brandsCol.find({}).toArray();
  const brandByName = new Map();
  for (const b of existingBrands) {
    if (b.name) brandByName.set(String(b.name).toLowerCase(), b);
  }

  for (const sb of seedBrands) {
    const key = String(sb.name).trim().toLowerCase();
    if (!brandByName.has(key)) {
      const res = await brandsCol.insertOne({ ...sb, createdAt: now, updatedAt: now });
      brandByName.set(key, { _id: res.insertedId, ...sb });
    }
  }

  const allProductBrandNames = new Set([
    ...seedProducts.map((p) => String(p.brandName || '').trim()).filter(Boolean),
    ...csvRows.map((r) => String(r.brandName || '').trim()).filter(Boolean),
  ]);
  let createdBrandsCount = 0;
  for (const name of allProductBrandNames) {
    const key = name.toLowerCase();
    if (!brandByName.has(key)) {
      const doc = {
        name,
        description: `${name} marine & industrial automation spare parts and control hardware.`,
        createdAt: now,
        updatedAt: now,
      };
      const res = await brandsCol.insertOne(doc);
      brandByName.set(key, { _id: res.insertedId, ...doc });
      createdBrandsCount++;
    }
  }
  console.log(`Synced OEM brands (${brandByName.size} total, ${createdBrandsCount} newly added from CSV batches).`);

  // 4. Insert curated published seed showcase products (unless --batches-only)
  const productDocs = [];
  for (const sp of seedProducts) {
    const matchedCat =
      catByName.get(String(sp.categoryName || '').trim().toLowerCase()) ||
      catBySlug.get(String(sp.categorySlug || '').trim().toLowerCase()) ||
      null;
    const matchedBrand = sp.brandName ? brandByName.get(String(sp.brandName).trim().toLowerCase()) : null;
    const classified = resolveAutomationClassification({
      coreCategory: matchedCat?.coreCategory || sp.coreCategory,
      division: sp.division,
      categoryCoreCategory: matchedCat?.coreCategory,
    });

    productDocs.push({
      title: sp.title,
      slug: sp.slug,
      partNumber: sp.partNumber,
      modelNumber: sp.modelNumber,
      brandName: sp.brandName,
      ...(matchedBrand ? { brand: matchedBrand._id } : {}),
      ...(matchedCat ? { category: matchedCat._id } : {}),
      coreCategory: classified.coreCategory || sp.coreCategory,
      division: classified.division || sp.division,
      condition: sp.condition || 'refurbished-tested',
      testingStatus: sp.testingStatus || '100% Bench & I/O Tested',
      warranty: sp.warranty || '12 Months Technical Warranty',
      originLocation: sp.originLocation || 'Bhavnagar / Alang Stock Hub',
      price: typeof sp.price === 'number' ? sp.price : 0,
      availability: sp.availability || 'in-stock',
      status: 'published',
      verifiedAt: now,
      imageRightsConfirmed: true,
      image: sp.image,
      featured: Boolean(sp.featured),
      description: sp.description,
      specifications: sp.specifications,
      keywords: sp.keywords,
      createdAt: now,
      updatedAt: now,
    });
  }

  // 5. Insert all 650 verified CSV batch rows
  for (const row of csvRows) {
    const matchedCat = catBySlug.get(String(row.categorySlug || '').trim().toLowerCase()) || null;
    const matchedBrand = row.brandName ? brandByName.get(String(row.brandName).trim().toLowerCase()) : null;
    const classified = resolveAutomationClassification({
      coreCategory: row.coreCategory,
      division: row.division,
      categoryCoreCategory: matchedCat?.coreCategory,
    });

    productDocs.push({
      title: row.title,
      slug: row.slug,
      ...(row.partNumber ? { partNumber: row.partNumber } : {}),
      ...(row.modelNumber ? { modelNumber: row.modelNumber } : {}),
      ...(row.sku ? { sku: row.sku } : {}),
      ...(row.brandName ? { brandName: row.brandName } : {}),
      ...(matchedBrand ? { brand: matchedBrand._id } : {}),
      ...(matchedCat ? { category: matchedCat._id } : {}),
      coreCategory: classified.coreCategory,
      division: classified.division,
      condition: row.condition || 'used-tested',
      availability: row.availability || 'on-demand',
      ...(row.testingStatus ? { testingStatus: row.testingStatus } : {}),
      ...(row.warranty ? { warranty: row.warranty } : {}),
      ...(row.originLocation ? { originLocation: row.originLocation } : {}),
      description: row.description,
      metaTitle: row.metaTitle,
      metaDescription: row.metaDescription,
      keywords: row.keywords,
      specifications: row.specifications,
      ...(row.verificationSource ? { verificationSource: row.verificationSource } : {}),
      imageRightsConfirmed: false,
      status: row.status || 'published',
      price: 0,
      featured: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  await prodsCol.insertMany(productDocs, { ordered: true });
  const finalTotal = await prodsCol.countDocuments({});
  const finalPublished = await prodsCol.countDocuments({ status: 'published' });
  const finalResearch = await prodsCol.countDocuments({ status: 'research-candidate' });

  console.log(
    `Fresh catalog ready! Total Products=${finalTotal} (Published=${finalPublished}, Research Candidates=${finalResearch}), Categories=${insertedCats.length}.`
  );
  await mongoose.disconnect();
}

const isEntryPoint =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isEntryPoint) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
