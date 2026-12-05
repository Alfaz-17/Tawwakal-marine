/**
 * Safely aligns existing MongoDB categories & products with the 3-sector Automation taxonomy:
 *   1. Marine Automation (division: 'marine' / 'marine-automation')
 *   2. Industrial Automation (division: 'industrial' / 'industrial-automation')
 *   3. Marine & Industrial Automation (division: 'both')
 *
 * Defaults to DRY RUN. Pass `--apply` to persist updates, and `--prune-unused` to delete
 * legacy non-automation or "Other" categories that have 0 attached products.
 */
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import {
  DUAL_SECTOR_AUTOMATION_SLUGS,
  NON_AUTOMATION_CATEGORY_SLUGS,
  isDisallowedOtherLabel,
} from '../lib/catalog/taxonomy.ts';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Non-fatal if OS/sandbox restricts custom DNS servers
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APPLY = process.argv.includes('--apply');
const PRUNE_UNUSED = process.argv.includes('--prune-unused');
const HELP = process.argv.includes('--help') || process.argv.includes('-h');

export function readMongoUri() {
  if (process.env.DB_URI?.trim()) return process.env.DB_URI.trim();
  const envPath = path.join(__dirname, '..', '.env');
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

export async function main() {
  if (HELP) {
    console.log(
      'Usage: node scripts/sync-three-automation-categories.mjs [--apply] [--prune-unused]\n' +
        '  Default mode: dry-run (no database writes)\n' +
        '  --apply        Persist 3-sector category & product updates\n' +
        '  --prune-unused Delete legacy non-automation/"Other" categories that have 0 attached products'
    );
    return;
  }

  const uri = readMongoUri();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;
  const catsCol = db.collection('categories');
  const prodsCol = db.collection('products');

  const categories = await catsCol.find({}).toArray();
  console.log(`Found ${categories.length} categories in DB (mode=${APPLY ? 'APPLY' : 'DRY-RUN'}).`);

  let updatedCats = 0;
  let updatedProds = 0;
  let prunedCats = 0;

  for (const cat of categories) {
    const slug = String(cat.slug || '').toLowerCase();
    const attachedCount = await prodsCol.countDocuments({ category: cat._id });

    if (
      NON_AUTOMATION_CATEGORY_SLUGS.has(slug) ||
      isDisallowedOtherLabel(cat.name) ||
      isDisallowedOtherLabel(slug)
    ) {
      console.log(`  [NON-AUTOMATION] ${cat.name} (${slug}) - attached products: ${attachedCount}`);
      if (APPLY && PRUNE_UNUSED && attachedCount === 0) {
        await catsCol.deleteOne({ _id: cat._id });
        prunedCats++;
        console.log(`    -> Deleted unused non-automation category ${slug}`);
      }
      continue;
    }

    if (DUAL_SECTOR_AUTOMATION_SLUGS.has(slug) || cat.division === 'general') {
      const catNeedsUpdate =
        cat.coreCategory !== 'Marine & Industrial Automation' || cat.division !== 'both';
      const unalignedProds = await prodsCol.countDocuments({
        category: cat._id,
        $or: [
          { coreCategory: { $ne: 'Marine & Industrial Automation' } },
          { division: { $ne: 'both' } },
        ],
      });

      if (catNeedsUpdate || unalignedProds > 0) {
        console.log(
          `  [DUAL SECTOR] ${cat.name} (${slug}) -> Marine & Industrial Automation (both) [catUpdate=${catNeedsUpdate}, productsToSync=${unalignedProds}]`
        );
        if (APPLY) {
          if (catNeedsUpdate) {
            await catsCol.updateOne(
              { _id: cat._id },
              { $set: { coreCategory: 'Marine & Industrial Automation', division: 'both' } }
            );
            updatedCats++;
          }
          if (unalignedProds > 0) {
            const prodRes = await prodsCol.updateMany(
              { category: cat._id },
              { $set: { coreCategory: 'Marine & Industrial Automation', division: 'both' } }
            );
            updatedProds += prodRes.modifiedCount || 0;
          }
        }
      }
    }
  }

  console.log(
    `Done (${APPLY ? 'APPLIED' : 'DRY-RUN'}): categories updated=${updatedCats}, products updated=${updatedProds}, unused categories pruned=${prunedCats}.`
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
