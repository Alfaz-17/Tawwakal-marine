import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getCache, setCache, invalidateCache } from '../lib/cache.ts';
import {
  buildCanonicalProductSlug,
  buildProductFaqs,
  buildProductImageSeoEntries,
  buildProductMetaDescription,
  buildProductSeoTitle,
  buildProductStructuredDataPayload,
  buildPartNumberVariants,
  buildFlexiblePartSearchPattern,
  buildProductOverview,
  DEFAULT_PRODUCT_WARRANTY,
  evaluateProductSeoReadiness,
  extractPartCandidatesFromSlug,
  formatProductCondition,
  formatSeoDisplayDate,
  hasRealProductImage,
  isProductIndexable,
  isProductSlugCanonical,
  resolveProductWarranty,
  SITE_CONTENT_UPDATED_ISO,
  SITE_CONTENT_UPDATED_LABEL,
  STOREFRONT_PRODUCT_FILTER,
} from '../lib/seo/product-seo.ts';
import {
  formatCategoryDocumentTitle,
  getCategorySeoProfile,
  getCuratedCategorySlugs,
  isDirectoryBrand,
} from '../lib/seo/category-seo.ts';
import { categories as seedCategories } from '../lib/seed-data.ts';
import {
  exportProductsToCsv,
  generateMasterCatalogueCsvTemplate,
  parseFaqCell,
  parseListCell,
  parseMasterCatalogueCsv,
  parseSpecificationsCell,
} from '../lib/catalog/csv.ts';
import {
  CORE_CATEGORIES,
  isDisallowedOtherLabel,
  normalizeCoreCategory,
  resolveAutomationClassification,
} from '../lib/catalog/taxonomy.ts';
import {
  PRODUCT_PLACEHOLDER_IMAGE,
  getProductGalleryImages,
  isNextImageOptimizable,
  normalizeProductImageSrc,
  resolveProductImage,
} from '../lib/product-image.ts';
import { slugifyProductTitle, validateAndNormalizeProductPayload } from '../lib/product-validation.ts';
import {
  repairMetaDescription,
  repairMetaTitle,
  repairSeoDraft,
  repairSeoSlug,
  validateSeo,
} from '../lib/seo/validate.ts';
import { PROMPT_VERSION, SEO_SYSTEM_PROMPT } from '../lib/seo/prompt.ts';
import { buildRobotsMetadata, isIndexableDeployment } from '../lib/seo/deployment.ts';
import {
  ENQUIRY_PURPOSES,
  extractProductHintFromLocation,
  formatAutoFilledProductLabel,
  shouldTriggerWelcomePopup,
} from '../lib/welcome-popup.ts';

console.log('\n========================================');
console.log('🧪 RUNNING UNIT TESTS');
console.log('========================================\n');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✔ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✖ [FAIL] ${name}`);
    console.error(`    Error: ${err.message}`);
    failed++;
  }
}

async function asyncTest(name, fn) {
  try {
    await fn();
    console.log(`  ✔ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✖ [FAIL] ${name}`);
    console.error(`    Error: ${err.message}`);
    failed++;
  }
}

// 1. Cache Utility Tests
test('SEO validator accepts a compliant Used product draft and reports each validation failure', () => {
  const input = { name: 'PLC', brand: 'Schneider Electric', partNumber: 'TM251MESE', condition: 'Used', specs: [{ label: 'Supply', value: '24V DC' }], warranty: '29 days' };
  const valid = { focus_keyword: 'Schneider Electric TM251MESE PLC', secondary_keywords: ['used PLC', 'price India', 'marine controller', 'Modicon M251'], meta_title: 'Schneider Electric TM251MESE PLC Logic Controller India', meta_description: 'Schneider Electric TM251MESE PLC logic controller in used condition. Request current availability, photographs and a quotation from our Bhavnagar team today.', slug: 'schneider-electric-tm251mese-plc', summary: 'Schneider Electric TM251MESE PLC controller available for quotation.', faq: [], image_alts: [], missing_info: [] };
  assert.deepEqual(validateSeo(valid, input), []);
  const cases = [
    ['title', { ...valid, meta_title: 'TM251MESE' }, 'Meta title'],
    ['description', { ...valid, meta_description: 'Short text.' }, 'Meta description'],
    ['slug', { ...valid, slug: 'TM251MESE PLC' }, 'Slug'],
    ['banned wording', { ...valid, summary: 'Genuine Schneider Electric TM251MESE' }, 'prohibited'],
    ['unsupported number', { ...valid, summary: 'Works at 480V with controller' }, 'number 480'],
    ['keyword repetition', { ...valid, summary: 'Schneider Electric TM251MESE PLC Schneider Electric TM251MESE PLC Schneider Electric TM251MESE PLC Schneider Electric TM251MESE PLC' }, 'more than three'],
    ['secondary keyword count', { ...valid, secondary_keywords: ['used'] }, '4–6'],
    ['secondary keyword uniqueness', { ...valid, secondary_keywords: ['same', 'same', 'x', 'y'] }, 'unique'],
  ];
  for (const [name, draft, expected] of cases) assert.ok(validateSeo(draft, input).some((message) => message.includes(expected)), `${name} case should fail`);

  const newInput = { name: 'Siemens S7-1200 PLC', brand: 'Siemens', partNumber: '6ES7214-1AG40-0XB0', condition: 'new-unused', modelSeries: 'S7-1200' };
  const newDraft = {
    focus_keyword: 'Siemens 6ES7214-1AG40-0XB0 PLC',
    secondary_keywords: ['new PLC', 'price India', 'S7-1200 CPU', 'Siemens automation'],
    meta_title: 'Siemens 6ES7214-1AG40-0XB0 S7-1200 PLC India',
    meta_description: 'Brand new Siemens 6ES7214-1AG40-0XB0 S7-1200 PLC available for immediate quotation from our Bhavnagar industrial automation stock hub today.',
    slug: 'siemens-6es7214-1ag40-0xb0-s7-1200-plc',
    summary: 'Brand new Siemens S7-1200 PLC 6ES7214-1AG40-0XB0.',
    faq: [],
  };
  assert.deepEqual(validateSeo(newDraft, newInput), []);
});

test('Product SEO readiness & payload normalization stay consistent across Product List, SEO Center, and save', () => {
  const ready = evaluateProductSeoReadiness({
    title: 'Siemens PLC',
    status: 'published',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/plc.jpg',
    partNumber: '6ES7315-2EH14-0AB0',
    slug: 'siemens-6es7315-2eh14-0ab0-plc',
    focusKeyword: 'Siemens 6ES7315-2EH14-0AB0 PLC',
    metaTitle: 'Siemens 6ES7315-2EH14-0AB0 PLC CPU India',
    metaDescription: 'Used Siemens 6ES7315-2EH14-0AB0 PLC module available for marine and industrial automation systems. Request a quote from Bhavnagar.',
    seoApproved: true,
  });
  assert.equal(ready.score, 6);
  assert.equal(ready.maxScore, 6);
  assert.equal(ready.crawlReady, true);
  assert.deepEqual(ready.missingLabels, []);

  const incomplete = evaluateProductSeoReadiness({ title: 'Draft item', status: 'verified' });
  assert.equal(incomplete.score, 0);
  assert.equal(incomplete.missingLabels.length, 6);

  const normalized = validateAndNormalizeProductPayload(
    {
      slug: 'siemens-6es7315-2eh14-0ab0-plc',
      altPartNumbers: ['6ES73152EH140AB0'],
    },
    'update'
  );
  assert.equal(normalized.valid, true);
  assert.equal(normalized.data.slug, 'siemens-6es7315-2eh14-0ab0-plc');
  assert.deepEqual(normalized.data.alternatePartNumbers, ['6ES73152EH140AB0']);

  // Legacy hyphenless / missing-part slugs are flagged and resolved to canonical part numbers
  const legacyProduct = {
    title: 'Motor Controller',
    brandName: 'Schneider Electric',
    partNumber: 'LTMR08PFM',
    slug: 'schneidermotorcontroller',
    status: 'published',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/mc.jpg',
    focusKeyword: 'Schneider Electric LTMR08PFM Motor Controller',
    metaTitle: 'Schneider Electric LTMR08PFM Motor Controller',
    metaDescription: 'Schneider Electric LTMR08PFM motor controller available for quotation from Tawwakal Marine & Automation.',
    seoApproved: true,
  };
  assert.equal(isProductSlugCanonical(legacyProduct), false);
  assert.ok(evaluateProductSeoReadiness(legacyProduct).missingLabels.includes('Clean URL slug'));
  assert.equal(buildCanonicalProductSlug(legacyProduct), 'schneider-electric-ltmr08pfm-motor-controller');
  assert.equal(
    isProductSlugCanonical({ ...legacyProduct, slug: 'schneider-electric-ltmr08pfm-motor-controller' }),
    true
  );
  assert.ok(extractPartCandidatesFromSlug('schneidermotorcontroller').includes('LTMR08PFM'));
  assert.ok(extractPartCandidatesFromSlug('schneider-ltmr08pfm-tesys-t-motor-controller').includes('ltmr08pfm'));
});

test('SEO repair helpers enforce 130-160 meta description, lowercase hyphen slug with part number, and prompt rules', () => {
  assert.ok(SEO_SYSTEM_PROMPT.includes('130–160 characters'));
  assert.ok(SEO_SYSTEM_PROMPT.includes('lowercase letters (a-z), numbers (0-9), and hyphens (-) ONLY'));

  const input = {
    name: 'PLC Logic Controller',
    brand: 'Schneider Electric',
    partNumber: 'TM251MESE',
    condition: 'used-tested',
    specs: [{ label: 'Supply', value: '24V DC' }],
    warranty: '30 days',
  };

  // Slug repairs: uppercase, underscores/slashes, compact PN, missing PN, empty
  assert.equal(slugifyProductTitle('Schneider_Electric/TM251MESE PLC'), 'schneider-electric-tm251mese-plc');
  assert.equal(repairSeoSlug('Schneider_Electric/TM251MESE PLC', input), 'schneider-electric-tm251mese-plc');
  assert.equal(repairSeoSlug('schneider-electric-plc-controller', input), 'schneider-electric-tm251mese-plc-controller');
  assert.equal(repairSeoSlug('', input), 'schneider-electric-tm251mese-plc-logic-controller');
  assert.equal(
    repairSeoSlug('lenze-e82ev7514c040-drive', { name: 'Drive', brand: 'Lenze', partNumber: 'E82EV751_4C040' }),
    'lenze-e82ev751-4c040-drive'
  );

  // Meta description length repairs across short and long inputs
  for (const sample of [
    '',
    'TM251MESE PLC.',
    'Schneider Electric TM251MESE PLC controller in used condition.',
    'Schneider Electric TM251MESE PLC logic controller in used condition available at Tawwakal Automation.',
    'Schneider Electric TM251MESE PLC logic controller in used condition available for marine and industrial automation systems at our Bhavnagar hub.',
    'Schneider Electric TM251MESE PLC logic controller in used condition supplied by Tawwakal Marine & Automation in Bhavnagar, Gujarat, India. Contact our marine and industrial automation team today for availability, unit photos, and a formal B2B quotation.',
  ]) {
    const fixed = repairMetaDescription(sample, input);
    assert.ok(
      fixed.length >= 130 && fixed.length <= 160,
      `Expected meta_description length 130-160, got ${fixed.length}: "${fixed}"`
    );
  }

  // Meta title repair
  const fixedTitle = repairMetaTitle('Short PLC', input);
  assert.ok(fixedTitle.length >= 40 && fixedTitle.length <= 62);
  assert.ok(fixedTitle.toLowerCase().includes('tm251mese'));

  // End-to-end draft repair produces zero validation errors
  const brokenDraft = {
    focus_keyword: 'Schneider Electric TM251MESE PLC',
    secondary_keywords: ['used PLC', 'used PLC', 'price India'],
    alt_part_numbers: [],
    meta_title: 'Short title',
    meta_description: 'Too short.',
    slug: 'Schneider Electric PLC',
    summary: 'Schneider Electric TM251MESE PLC logic controller.',
    description: '',
    faq: [],
    image_alts: [],
    missing_info: [],
    competitor_analysis: '',
    recommended_updates: [],
  };
  const repaired = repairSeoDraft(brokenDraft, input);
  assert.deepEqual(validateSeo(repaired, input), []);
  assert.ok(repaired.description.length > 0);
  assert.match(repaired.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(repaired.slug.includes('tm251mese'));
  assert.ok(repaired.meta_description.length >= 130 && repaired.meta_description.length <= 160);
});

test('Cache: setCache stores and getCache retrieves data', () => {
  setCache('test:key1', { part: '6ES7315-2EH14-0AB0', stock: 5 }, 60);
  const data = getCache('test:key1');
  assert.ok(data);
  assert.equal(data.part, '6ES7315-2EH14-0AB0');
  assert.equal(data.stock, 5);
});

test('Cache: getCache returns null for non-existent keys', () => {
  const data = getCache('test:nonexistent');
  assert.equal(data, null);
});

test('Cache: TTL expiration returns null after expiry', () => {
  setCache('test:expired', { test: true }, -1); // already expired
  const data = getCache('test:expired');
  assert.equal(data, null);
});

test('Cache: invalidateCache clears keys matching prefix', () => {
  setCache('products:item1', { id: 1 }, 60);
  setCache('products:item2', { id: 2 }, 60);
  setCache('categories:item1', { id: 3 }, 60);

  invalidateCache('products');

  assert.equal(getCache('products:item1'), null);
  assert.equal(getCache('products:item2'), null);
  assert.ok(getCache('categories:item1')); // categories untouched
});

// 2. Authentication & JWT Token Tests
const TEST_JWT_SECRET = 'Tawwakal-marine.DB';

test('Auth: JWT Token Signing and Verification', () => {
  const payload = { userId: 'admin_test_123', email: 'tawwakalautomation@gmail.com' };
  const token = jwt.sign(payload, TEST_JWT_SECRET, { expiresIn: '1d' });
  assert.ok(token);

  const decoded = jwt.verify(token, TEST_JWT_SECRET);
  assert.equal(decoded.userId, 'admin_test_123');
  assert.equal(decoded.email, 'tawwakalautomation@gmail.com');
});

test('Auth: Reject invalid or forged JWT token', () => {
  assert.throws(() => {
    jwt.verify('invalid.token.signature', TEST_JWT_SECRET);
  });
});

// 3. Password Hashing (bcryptjs) Tests
await asyncTest('Password Hashing: bcrypt hash and verification match', async () => {
  const rawPassword = 'Tawwakal@123';
  const hashed = await bcrypt.hash(rawPassword, 10);
  assert.ok(hashed && hashed.startsWith('$2'));

  const isMatch = await bcrypt.compare(rawPassword, hashed);
  assert.equal(isMatch, true);

  const isWrongMatch = await bcrypt.compare('WrongPassword999', hashed);
  assert.equal(isWrongMatch, false);
});

// 4. Slug Generator Helper Tests
test('Slugify: generates clean SEO friendly product & category slugs', () => {
  const slugify = (text) => text.toLowerCase().trim().replace(/[^\w ]+/g, '').replace(/ +/g, '-');
  
  assert.equal(
    slugify('Siemens Simatic S7-300 CPU 315-2 PN/DP'),
    'siemens-simatic-s7300-cpu-3152-pndp'
  );
  assert.equal(
    slugify('Oil Mist Detectors (OMD)'),
    'oil-mist-detectors-omd'
  );
  assert.equal(
    slugify('Danfoss VLT AutomationDrive FC 302 37kW!'),
    'danfoss-vlt-automationdrive-fc-302-37kw'
  );
});

// 5. Schema.org Structured Data Formatter Test
test('Structured Data: builds valid Product schema', () => {
  const product = {
    title: 'Siemens S7-300 CPU',
    sku: '6ES7315-2EH14-0AB0',
    brandName: 'Siemens',
    availability: 'in-stock',
    condition: 'used-tested'
  };

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    sku: product.sku,
    brand: { '@type': 'Brand', name: product.brandName },
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/UsedCondition',
      seller: { '@type': 'Organization', name: 'Tawwakal Automation' }
    }
  };

  assert.equal(schema['@type'], 'Product');
  assert.equal(schema.sku, '6ES7315-2EH14-0AB0');
  assert.equal(schema.offers.availability, 'https://schema.org/InStock');
  assert.equal(schema.brand.name, 'Siemens');
});

// 6. Edge Case Guards (Regex escaping, Condition Schema mapping, WebP image resolution)
test('Search Edge Case: escapes regex metacharacters in part numbers cleanly', () => {
  const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const riskyInputs = ['C++', '24V (DC)', '6ES7[315]', '100%*'];
  for (const input of riskyInputs) {
    const rx = new RegExp(escapeRegex(input), 'i');
    assert.equal(rx.test(`Module ${input} unit`), true);
  }
});

test('Schema Condition Mapping: handles all Mongoose Product condition enum values', () => {
  const mapSchemaCondition = (cond) => {
    if (cond === 'new' || cond === 'brand-new-sealed' || cond === 'new-open-box') {
      return 'https://schema.org/NewCondition';
    }
    if (cond === 'refurbished' || cond === 'refurbished-tested' || cond === 'reconditioned') {
      return 'https://schema.org/RefurbishedCondition';
    }
    return 'https://schema.org/UsedCondition';
  };
  assert.equal(mapSchemaCondition('brand-new-sealed'), 'https://schema.org/NewCondition');
  assert.equal(mapSchemaCondition('new-open-box'), 'https://schema.org/NewCondition');
  assert.equal(mapSchemaCondition('refurbished-tested'), 'https://schema.org/RefurbishedCondition');
  assert.equal(mapSchemaCondition('reconditioned'), 'https://schema.org/RefurbishedCondition');
  assert.equal(mapSchemaCondition('used-tested'), 'https://schema.org/UsedCondition');
});

test('Asset Resolution: converts local category PNGs to WebP without corrupting CDN URLs', () => {
  const resolveCategoryImage = (image) => {
    if (!image) return '/categories/plc-systems.webp';
    if (image.startsWith('/categories/')) return image.replace(/\.png$/i, '.webp');
    return image;
  };
  assert.equal(resolveCategoryImage('/categories/plc-systems.png'), '/categories/plc-systems.webp');
  assert.equal(
    resolveCategoryImage('https://res.cloudinary.com/aedvwuiw/image/upload/v1/sample.png'),
    'https://res.cloudinary.com/aedvwuiw/image/upload/v1/sample.png'
  );
  assert.equal(resolveCategoryImage(''), '/categories/plc-systems.webp');
});

// 7. Product Page SEO Helpers Tests
test('Product SEO: isProductIndexable blocks non-published and thin pages', () => {
  assert.equal(isProductIndexable({ title: 'Test', status: 'research-candidate', partNumber: '123' }), false);
  assert.equal(isProductIndexable({ title: 'Test', status: 'archived', partNumber: '123' }), false);
  assert.equal(isProductIndexable({ title: 'Thin Record', status: 'published', description: 'Short' }), false);
  assert.equal(isProductIndexable({ title: 'Siemens S7-300 CPU', partNumber: '6ES7315-2EH14-0AB0' }), true);
  assert.equal(
    isProductIndexable({ title: 'Marine Alarm Unit', status: 'published', description: 'Tested alarm module ready for industrial and marine vessel deployment.' }),
    true
  );
});

test('Product SEO: buildProductSeoTitle avoids duplicate Tawwakal brand suffix', () => {
  const title = buildProductSeoTitle({
    title: 'Simatic S7-300 CPU',
    partNumber: '6ES7315-2EH14-0AB0',
    brandName: 'Siemens',
  });
  assert.equal(title, '6ES7315-2EH14-0AB0 - Simatic S7-300 CPU - Siemens');
  assert.equal(String(title).toLowerCase().includes('tawwakal'), false);

  const customWithBrand = buildProductSeoTitle({
    title: 'Simatic S7-300 CPU',
    metaTitle: '6ES7315-2EH14-0AB0 | Tawwakal Marine & Automation',
  });
  assert.deepEqual(customWithBrand, { absolute: '6ES7315-2EH14-0AB0 | Tawwakal Marine & Automation' });
});

test('Product SEO: buildProductMetaDescription keeps length <= 160 and includes part number', () => {
  const desc = buildProductMetaDescription({
    title: 'VLT AutomationDrive FC 302',
    partNumber: '131B0044',
    brandName: 'Danfoss',
    condition: 'refurbished-tested',
  });
  assert.ok(desc.includes('131B0044'));
  assert.ok(desc.length <= 160);
});

test('Product SEO: buildProductFaqs generates factual FAQs from product fields', () => {
  const faqs = buildProductFaqs({
    title: 'Graviner Mark 6 OMD',
    partNumber: 'MK6-54000',
    brandName: 'Graviner',
    condition: 'refurbished-tested',
    testingStatus: 'Bench Tested',
  });
  assert.ok(faqs.length >= 3);
  assert.ok(faqs.some(f => f.answer.includes('MK6-54000')));
});

// 8. Master Product Catalogue CSV Parser & Template Tests
test('Catalog CSV: template round-trips through parser with published defaults', () => {
  const templateCsv = generateMasterCatalogueCsvTemplate();
  const parsed = parseMasterCatalogueCsv(templateCsv);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0].partNumber, '6ES7315-2EH14-0AB0');
  assert.equal(parsed.rows[0].status, 'published');
  assert.ok(Array.isArray(parsed.rows[0].keywords) && parsed.rows[0].keywords.includes('Siemens S7-300'));
});

test('Catalog CSV: handles quoted commas and invalid status fallback safely', () => {
  const csv = [
    'title,partNumber,brandName,description,status',
    '"ABB ACS800, 37kW Drive",ACS800-01-0050-3,ABB,"Tested drive, 3-phase 400V",invalid-status',
  ].join('\n');
  const parsed = parseMasterCatalogueCsv(csv);
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.rows[0].title, 'ABB ACS800, 37kW Drive');
  assert.equal(parsed.rows[0].description, 'Tested drive, 3-phase 400V');
  assert.equal(parsed.rows[0].status, 'published');
});

test('Catalog CSV: parses all SEO & specification fields (JSON and Key: Value)', () => {
  const jsonSpecs = parseSpecificationsCell('{"Voltage":"24V DC","Protocol":"PROFINET"}');
  assert.deepEqual(jsonSpecs, { Voltage: '24V DC', Protocol: 'PROFINET' });

  const kvSpecs = parseSpecificationsCell('Power: 37 kW; Supply: 380-480V AC');
  assert.deepEqual(kvSpecs, { Power: '37 kW', Supply: '380-480V AC' });

  const exported = exportProductsToCsv([
    {
      title: 'Danfoss VLT FC 302',
      slug: 'danfoss-vlt-fc-302-131b0044',
      partNumber: '131B0044',
      modelNumber: 'FC-302P37KT5E20H1',
      brandName: 'Danfoss',
      category: { slug: 'vfd-inverters' },
      coreCategory: 'Industrial Automation',
      division: 'both',
      condition: 'refurbished-tested',
      availability: 'on-demand',
      testingStatus: 'Load Tested',
      warranty: '12 Months',
      originLocation: 'Bhavnagar / Alang',
      description: 'Tested Danfoss frequency converter.',
      metaTitle: '131B0044 Danfoss VLT FC 302 Drive',
      metaDescription: '131B0044 Danfoss VLT FC 302 tested inverter ready for quotation.',
      keywords: ['Danfoss FC 302', '131B0044'],
      specifications: { Power: '37 kW', Voltage: '380-480V' },
      status: 'published',
      imageRightsConfirmed: true,
    },
  ]);

  const roundTrip = parseMasterCatalogueCsv(exported);
  assert.equal(roundTrip.errors.length, 0);
  assert.equal(roundTrip.rows.length, 1);
  assert.equal(roundTrip.rows[0].slug, 'danfoss-vlt-fc-302-131b0044');
  assert.equal(roundTrip.rows[0].availability, 'on-demand');
  assert.equal(roundTrip.rows[0].metaTitle, '131B0044 Danfoss VLT FC 302 Drive');
  assert.equal(roundTrip.rows[0].testingStatus, 'Load Tested');
  assert.equal(roundTrip.rows[0].warranty, '12 Months');
  assert.equal(roundTrip.rows[0].originLocation, 'Bhavnagar / Alang');
  assert.equal(roundTrip.rows[0].imageRightsConfirmed, true);
  assert.deepEqual(roundTrip.rows[0].specifications, { Power: '37 kW', Voltage: '380-480V' });
});

test('Taxonomy: enforces 3 automation core categories and rejects "Other"', () => {
  assert.deepEqual([...CORE_CATEGORIES], [
    'Marine Automation',
    'Industrial Automation',
    'Marine & Industrial Automation',
  ]);
  assert.equal(normalizeCoreCategory('Marine Automation'), 'Marine Automation');
  assert.equal(normalizeCoreCategory('industrial-automation'), 'Industrial Automation');
  assert.equal(normalizeCoreCategory('Marine & Industrial Automation'), 'Marine & Industrial Automation');
  assert.equal(normalizeCoreCategory('both'), 'Marine & Industrial Automation');
  assert.equal(normalizeCoreCategory('Other'), null);
  assert.equal(isDisallowedOtherLabel('Other'), true);
  assert.equal(isDisallowedOtherLabel('Miscellaneous'), true);

  const rejected = resolveAutomationClassification({ coreCategory: 'Other' });
  assert.ok(rejected.error);
  assert.equal(rejected.coreCategory, null);

  const dual = resolveAutomationClassification({ coreCategory: 'Marine & Industrial Automation' });
  assert.equal(dual.coreCategory, 'Marine & Industrial Automation');
  assert.equal(dual.division, 'both');

  const csvDual = parseMasterCatalogueCsv([
    'title,partNumber,categorySlug,coreCategory,status',
    'Danfoss MBS 3000 Transmitter,060G1105,transmitters,Marine & Industrial Automation,research-candidate',
  ].join('\n'));
  assert.equal(csvDual.rows[0].coreCategory, 'Marine & Industrial Automation');
  assert.equal(csvDual.rows[0].division, 'both');
});

// 9. Tawwakal Product Image Normalization & Placeholder Fallback Tests
test('Product Image: resolves missing, invalid, and legacy placeholders to Tawwakal placeholder', () => {
  assert.equal(PRODUCT_PLACEHOLDER_IMAGE, '/product-placeholder.webp');
  assert.equal(normalizeProductImageSrc(undefined), null);
  assert.equal(normalizeProductImageSrc(null), null);
  assert.equal(normalizeProductImageSrc('   '), null);
  assert.equal(normalizeProductImageSrc('N/A'), null);
  assert.equal(normalizeProductImageSrc('/placeholder.svg'), null);
  assert.equal(normalizeProductImageSrc('/product-placeholder.png'), null);
  assert.equal(normalizeProductImageSrc('/product-placeholder.webp'), null);
  assert.equal(normalizeProductImageSrc('/categories/plc-systems.png'), null);
  assert.equal(normalizeProductImageSrc('relative-broken-path.jpg'), null);

  assert.equal(resolveProductImage(''), PRODUCT_PLACEHOLDER_IMAGE);
  assert.equal(resolveProductImage('/placeholder.svg'), PRODUCT_PLACEHOLDER_IMAGE);
  assert.equal(resolveProductImage('/product-placeholder.png'), PRODUCT_PLACEHOLDER_IMAGE);
  assert.equal(
    resolveProductImage('https://res.cloudinary.com/aedvwuiw/image/upload/v1/siemens.jpg'),
    'https://res.cloudinary.com/aedvwuiw/image/upload/v1/siemens.jpg'
  );
});

test('Product Image: builds deduplicated gallery list and handles Next image optimizer host safety', () => {
  const gallery = getProductGalleryImages({
    image: '/placeholder.svg',
    images: [
      '',
      'https://res.cloudinary.com/aedvwuiw/image/upload/v1/unit-1.jpg',
      'https://res.cloudinary.com/aedvwuiw/image/upload/v1/unit-1.jpg',
      'https://vendor.example.com/broken-or-external.jpg',
    ],
  });
  assert.deepEqual(gallery, [
    'https://res.cloudinary.com/aedvwuiw/image/upload/v1/unit-1.jpg',
    'https://vendor.example.com/broken-or-external.jpg',
  ]);

  assert.equal(isNextImageOptimizable('/product-placeholder.webp'), true);
  assert.equal(isNextImageOptimizable('/placeholder.svg'), false);
  assert.equal(isNextImageOptimizable('https://res.cloudinary.com/aedvwuiw/image/upload/v1/unit-1.jpg'), true);
  assert.equal(isNextImageOptimizable('https://vendor.example.com/external.jpg'), false);
});

// 10. Product Form & API Minimal Required Fields Tests
test('Product Validation: allows create with only Product Name and Category, making all other fields optional', () => {
  const validCatId = '507f1f77bcf86cd799439011';

  const minimalCreate = validateAndNormalizeProductPayload(
    {
      title: '  Siemens S7-300 Module  ',
      category: validCatId,
      description: '',
      partNumber: '',
      brandName: '',
      slug: '',
      image: '',
      images: ['', '  '],
    },
    'create'
  );
  assert.equal(minimalCreate.valid, true);
  assert.equal(minimalCreate.data.title, 'Siemens S7-300 Module');
  assert.equal(minimalCreate.data.category, validCatId);
  assert.equal(minimalCreate.data.slug, undefined);
  assert.equal(minimalCreate.data.warranty, '29 days');
  assert.deepEqual(minimalCreate.data.images, []);

  const customWarrantyCreate = validateAndNormalizeProductPayload(
    { title: 'Siemens Module', category: validCatId, warranty: '60 days' },
    'create'
  );
  assert.equal(customWarrantyCreate.data.warranty, '60 days');

  const clearedWarrantyUpdate = validateAndNormalizeProductPayload({ warranty: '   ' }, 'update');
  assert.equal(clearedWarrantyUpdate.data.warranty, '29 days');

  assert.equal(DEFAULT_PRODUCT_WARRANTY, '29 days');
  assert.equal(resolveProductWarranty(''), '29 days');
  assert.equal(resolveProductWarranty(null), '29 days');
  assert.equal(resolveProductWarranty('90 days'), '90 days');

  const defaultWarrantyFaq = buildProductFaqs({
    title: 'Siemens PLC',
    partNumber: '6ES7315-2EH14-0AB0',
    condition: 'used-tested',
  });
  assert.ok(defaultWarrantyFaq.some((f) => f.answer.includes('29 days')));

  const templateRows = parseMasterCatalogueCsv(generateMasterCatalogueCsvTemplate()).rows;
  assert.equal(templateRows[0].warranty, '29 days');
  assert.equal(templateRows[1].warranty, '29 days');
  const exportedDefault = parseMasterCatalogueCsv(exportProductsToCsv([{ title: 'ABB Drive' }])).rows;
  assert.equal(exportedDefault[0].warranty, '29 days');

  const missingTitle = validateAndNormalizeProductPayload({ title: '  ', category: validCatId }, 'create');
  assert.equal(missingTitle.valid, false);

  const missingCat = validateAndNormalizeProductPayload({ title: 'Valid Product', category: '' }, 'create');
  assert.equal(missingCat.valid, false);

  const partialStatusUpdate = validateAndNormalizeProductPayload({ status: 'verified' }, 'update');
  assert.equal(partialStatusUpdate.valid, true);

  const clearTitleUpdate = validateAndNormalizeProductPayload({ title: '  ' }, 'update');
  assert.equal(clearTitleUpdate.valid, false);

  const clearCategoryUpdate = validateAndNormalizeProductPayload({ category: '' }, 'update');
  assert.equal(clearCategoryUpdate.valid, false);
});

// 11. New / Unused Condition Truthfulness Tests
test('Product SEO: formats new-unused cleanly without false tested/warranty claims', () => {
  assert.equal(formatProductCondition('new-unused'), 'New / Unused');

  const faqs = buildProductFaqs({
    title: 'Kongsberg RCU-502 Remote Controller Unit (24 Pcs New / Unused)',
    partNumber: 'RCU-502',
    brandName: 'Kongsberg Maritime',
    condition: 'new-unused',
    testingStatus: '',
    warranty: '',
  });
  const condFaq = faqs.find((f) => f.question.includes('condition'));
  assert.ok(condFaq);
  assert.ok(condFaq.answer.includes('New / Unused'));
  assert.equal(/12 Months|Bench & I\/O Tested|factory-sealed/i.test(condFaq.answer.replace(/not represented as refurbished, bench-tested, or factory-sealed/i, '')), false);
});

test('Structured Data: omits Offer prices and invalid Product markup across quote-only catalog', () => {
  const quoteOnly = buildProductStructuredDataPayload(
    {
      title: 'Kongsberg RTB-420 Remote Termination Board (48 Pcs New / Unused)',
      partNumber: 'RTB-420',
      brandName: 'Kongsberg Maritime',
      condition: 'new-unused',
      price: 0,
      reviews: [],
    },
    'kongsberg-rtb-420-remote-termination-board-48-pcs',
    []
  );
  assert.equal(quoteOnly.primarySchema['@type'], 'WebPage');
  assert.equal(quoteOnly.primarySchema.offers, undefined);
  assert.equal(quoteOnly.faqSchema?.['@type'], 'FAQPage');

  const legacyPriced = buildProductStructuredDataPayload(
    {
      title: 'Kongsberg RTB-420 Remote Termination Board (48 Pcs New / Unused)',
      partNumber: 'RTB-420',
      brandName: 'Kongsberg Maritime',
      condition: 'new-unused',
      price: 250,
    },
    'kongsberg-rtb-420-remote-termination-board-48-pcs',
    ['https://res.cloudinary.com/demo/image/upload/sample.jpg']
  );
  assert.equal(legacyPriced.primarySchema['@type'], 'WebPage');
  assert.equal(legacyPriced.primarySchema.offers, undefined);

  const faqs = buildProductFaqs({
    title: 'Kongsberg RTB-420 Remote Termination Board (48 Pcs New / Unused)',
    partNumber: 'RTB-420',
    brandName: 'Kongsberg Maritime',
    condition: 'new-unused',
  });
  const faqText = faqs.map((f) => `${f.question} ${f.answer}`).join(' ');
  assert.equal(/\bbulk\b|\bpricing\b/i.test(faqText), false);
});

test('Schema Hardening: handles malformed review dates, duplicate FAQs, and CSV new-unused cleanly', () => {
  const validSchema = buildProductStructuredDataPayload(
    {
      title: 'Kongsberg RCU-502',
      partNumber: 'RCU-502',
      brandName: 'Kongsberg Maritime',
      condition: 'new-unused',
      specifications: { 'EAN / GTIN': '3606480648878' },
      reviews: [{ rating: 5, userName: 'Inspector', date: '2026-12-01T00:00:00.000Z', comment: 'Verified' }],
    },
    'kongsberg-rcu-502',
    []
  );
  assert.equal(validSchema.primarySchema.gtin13, '3606480648878');

  const withBadDateAndDupFaq = buildProductStructuredDataPayload(
    {
      title: 'Kongsberg RCU-502',
      partNumber: 'RCU-502',
      brandName: 'Kongsberg Maritime',
      condition: 'new-unused',
      reviews: [{ rating: 5, userName: 'Inspector', date: 'not-a-valid-date', comment: 'Good' }],
      questions: [
        { question: 'What are the exact identification details for Kongsberg RCU-502?', answer: 'Duplicate custom answer' },
        { question: '   ', answer: 'Empty question ignored' },
      ],
    },
    'kongsberg-rcu-502',
    []
  );
  assert.equal(withBadDateAndDupFaq.primarySchema['@type'], 'Product');
  assert.equal(withBadDateAndDupFaq.primarySchema.review[0].datePublished, undefined);

  const faqNames = withBadDateAndDupFaq.faqSchema.mainEntity.map((q) => q.name.toLowerCase());
  assert.equal(new Set(faqNames).size, faqNames.length);
  assert.equal(faqNames.some((q) => !q.trim()), false);

  const parsedNewUnusedCsv = parseMasterCatalogueCsv([
    'title,partNumber,categorySlug,condition,status',
    'Kongsberg RCU-502,RCU-502,kongsberg-marine-automation,new-unused,published',
  ].join('\n'));
  assert.equal(parsedNewUnusedCsv.rows[0].condition, 'new-unused');
});

// 12. Part Number Variants, Flexible Search Regex & Raw Meta Cleanup Tests
test('Part Number Variants & Search: normalizes separators across underscore, hyphen, space, and compact forms', () => {
  const lenzeVariants = buildPartNumberVariants('E82EV751_4C040');
  assert.deepEqual(lenzeVariants, [
    'E82EV751_4C040',
    'E82EV751-4C040',
    'E82EV751 4C040',
    'E82EV7514C040',
  ]);

  const messungVariants = buildPartNumberVariants('MS-100T-PE');
  assert.ok(messungVariants.includes('MS-100T-PE'));
  assert.ok(messungVariants.includes('MS100T-PE'));
  assert.ok(messungVariants.includes('MS100TPE'));
  assert.ok(messungVariants.includes('MS 100T PE'));

  const pattern = buildFlexiblePartSearchPattern('E82EV751 4C040');
  assert.ok(pattern);
  const regex = new RegExp(pattern, 'i');
  assert.equal(regex.test('E82EV751_4C040'), true);
  assert.equal(regex.test('E82EV751-4C040'), true);
  assert.equal(regex.test('E82EV7514C040'), true);
  assert.equal(regex.test('Siemens 6ES7'), false);
});

test('Product SEO: repairs typo/weak metaTitle and raw newline metaDescription to <60 title & CTA summary', () => {
  const lenzeTitle = buildProductSeoTitle({
    title: 'LENZE E82EV751_4C040 DRIVE',
    partNumber: 'E82EV751_4C040',
    brandName: 'LENZE',
    condition: 'used-tested',
    metaTitle: 'E82EV75_14C040 DRIVE',
  });
  assert.equal(typeof lenzeTitle, 'object');
  assert.ok(lenzeTitle.absolute.includes('E82EV751_4C040'));
  assert.equal(lenzeTitle.absolute.includes('E82EV75_14C040'), false);
  assert.ok(lenzeTitle.absolute.length <= 60);

  const rawMetaDesc = buildProductMetaDescription({
    title: 'MESSUNG MS-100T-PE SMART TOUCH HMI',
    partNumber: 'MS-100T-PE',
    brandName: 'MESSUNG',
    condition: 'used-tested',
    description: 'MESSUNG\n MS-100T-PE \nSMART TOUCH HMI\n24VDC',
    metaDescription: 'MESSUNG\n MS-100T-PE \nSMART TOUCH HMI\n24VDC',
  });
  assert.equal(/[\r\n]/.test(rawMetaDesc), false);
  assert.ok(rawMetaDesc.includes('MS-100T-PE'));
  assert.ok(rawMetaDesc.toLowerCase().includes('quote'));
  assert.ok(rawMetaDesc.length >= 90 && rawMetaDesc.length <= 160);

  const overview = buildProductOverview({
    title: 'LENZE E82EV751_4C040 DRIVE',
    partNumber: 'E82EV751_4C040',
    brandName: 'LENZE',
    condition: 'used-tested',
    category: { name: 'Industrial AC & DC Drives' },
  });
  assert.ok(overview.partVariants.includes('E82EV7514C040'));
  assert.ok(overview.applicationNotes.toLowerCase().includes('nameplate'));
});

test('Storefront Image Visibility: keeps real-photo detection strict for Image SEO while publishing fallback listings', () => {
  assert.equal(hasRealProductImage(null), false);
  assert.equal(hasRealProductImage({ title: 'No Img', image: '' }), false);
  assert.equal(hasRealProductImage({ title: 'Legacy Icon', image: '/categories/plc-systems.webp' }), false);
  assert.equal(hasRealProductImage({ title: 'Placeholder PNG', image: '/product-placeholder.png', images: ['N/A'] }), false);
  assert.equal(hasRealProductImage({ title: 'Placeholder WebP', image: '/product-placeholder.webp', images: ['N/A'] }), false);
  assert.equal(
    hasRealProductImage({
      title: 'Schneider TM251MESE',
      image: 'https://res.cloudinary.com/dljbyn2lk/image/upload/v1/sample.jpg',
    }),
    true
  );
  assert.equal(
    hasRealProductImage({
      title: 'Gallery Only',
      image: '',
      images: ['/placeholder.svg', 'https://res.cloudinary.com/dljbyn2lk/image/upload/v1/gallery.jpg'],
    }),
    true
  );
  assert.ok(Array.isArray(STOREFRONT_PRODUCT_FILTER.$or));
});

test('Google Images SEO: emits distinct per-photo metadata and binds all ImageObjects to canonical URL', () => {
  const photos = [
    'https://res.cloudinary.com/dljbyn2lk/image/upload/v1/p1.jpg',
    'https://res.cloudinary.com/dljbyn2lk/image/upload/v1/p2.jpg',
    'https://res.cloudinary.com/dljbyn2lk/image/upload/v1/p3.jpg',
  ];
  const sampleProd = {
    title: 'Siemens 6ES7 972-0AA01-0XA0 SIMATIC DP RS485 Repeater',
    partNumber: '6ES7 972-0AA01-0XA0',
    brandName: 'Siemens',
    condition: 'used-tested',
    keywords: ['6ES7972-0AA01-0XA0', '6ES79720AA010XA0', 'PROFIBUS Repeater'],
  };

  const entries = buildProductImageSeoEntries(sampleProd, 'siemens-6es7-972-0aa01-0xa0-profibus-repeater', photos);
  assert.equal(entries.length, 3);
  assert.equal(new Set(entries.map((e) => e.alt)).size, 3);
  assert.equal(new Set(entries.map((e) => e.title)).size, 3);
  assert.equal(new Set(entries.map((e) => e.caption)).size, 3);

  const schema = buildProductStructuredDataPayload(
    sampleProd,
    'siemens-6es7-972-0aa01-0xa0-profibus-repeater',
    photos
  );
  assert.equal(schema.primarySchema['@type'], 'WebPage');
  assert.equal(schema.primarySchema.primaryImageOfPage.contentUrl, photos[0]);
  assert.equal(schema.primarySchema.image.length, 3);
  assert.equal(schema.primarySchema.image[2].contentUrl, photos[2]);
  assert.equal(schema.primarySchema.image[2].representativeOfPage, false);
});

test('Welcome Popup: triggers only after visitor exploration, exposes 4 purposes, and auto-fills product/search hints', () => {
  assert.deepEqual(
    ENQUIRY_PURPOSES.map((p) => p.id),
    ['product-availability', 'quotation', 'technical-support', 'catalogue']
  );

  // Never block immediately on landing (< 10s) or on admin/contact pages or when handled
  assert.equal(
    shouldTriggerWelcomePopup({
      pathname: '/',
      alreadyHandled: false,
      hasOpenModal: false,
      elapsedSeconds: 3,
      pagesVisited: 1,
      maxScrollY: 500,
      scrollRatio: 0.6,
    }),
    false
  );
  assert.equal(
    shouldTriggerWelcomePopup({
      pathname: '/admin/products',
      alreadyHandled: false,
      hasOpenModal: false,
      elapsedSeconds: 30,
      pagesVisited: 3,
      maxScrollY: 600,
      scrollRatio: 0.5,
    }),
    false
  );
  assert.equal(
    shouldTriggerWelcomePopup({
      pathname: '/contact',
      alreadyHandled: false,
      hasOpenModal: false,
      elapsedSeconds: 30,
      pagesVisited: 2,
      maxScrollY: 600,
      scrollRatio: 0.5,
    }),
    false
  );

  // Triggers after exploration (>= 10s + scroll / multi-page / dwell)
  assert.equal(
    shouldTriggerWelcomePopup({
      pathname: '/product/schneider-electric-ltmr08pfm-motor-controller',
      alreadyHandled: false,
      hasOpenModal: false,
      elapsedSeconds: 11,
      pagesVisited: 1,
      maxScrollY: 400,
      scrollRatio: 0.35,
    }),
    true
  );
  assert.equal(
    shouldTriggerWelcomePopup({
      pathname: '/products',
      alreadyHandled: false,
      hasOpenModal: false,
      elapsedSeconds: 12,
      pagesVisited: 2,
      maxScrollY: 0,
      scrollRatio: 0,
    }),
    true
  );

  // Auto-fills from product page / image section or ?q= search query
  assert.equal(
    formatAutoFilledProductLabel({
      productTitle: 'Schneider Electric Motor Controller',
      partNumber: 'LTMR08PFM',
      source: 'image-section',
    }),
    'Schneider Electric Motor Controller (LTMR08PFM)'
  );
  assert.equal(
    formatAutoFilledProductLabel({
      productTitle: 'Schneider Electric LTMR08PFM Motor Controller',
      partNumber: 'LTMR08PFM',
      source: 'product-page',
    }),
    'Schneider Electric LTMR08PFM Motor Controller'
  );
  const searchHint = extractProductHintFromLocation('/products', '?q=6ES7315-2EH14-0AB0');
  assert.equal(searchHint?.productTitle, '6ES7315-2EH14-0AB0');
  assert.equal(searchHint?.partNumber, '6ES7315-2EH14-0AB0');
  assert.equal(formatAutoFilledProductLabel(searchHint), '6ES7315-2EH14-0AB0');

  const productUrlHint = extractProductHintFromLocation('/product/schneider-electric-ltmr08pfm-motor-controller', '');
  assert.equal(productUrlHint?.source, 'product-page');
  assert.equal(productUrlHint?.partNumber, 'LTMR08PFM');
  assert.ok(productUrlHint?.productTitle?.includes('LTMR08PFM'));

  const brandUrlHint = extractProductHintFromLocation('/brand/Schneider%20Electric', '');
  assert.equal(brandUrlHint?.source, 'brand');
  assert.equal(brandUrlHint?.brandName, 'Schneider Electric');

  const categoryParamHint = extractProductHintFromLocation('/products', '?category=plc-systems');
  assert.equal(categoryParamHint?.source, 'category');
  assert.equal(categoryParamHint?.productTitle, 'Plc Systems');
});

test('Catalog CSV SEO/AEO/GEO: template parses FAQs, entities, approvals, and validates SEO lengths', () => {
  const parsedTemplate = parseMasterCatalogueCsv(generateMasterCatalogueCsvTemplate());
  assert.equal(parsedTemplate.errors.length, 0);
  const row0 = parsedTemplate.rows[0];
  assert.ok(row0.focusKeyword);
  assert.ok(Array.isArray(row0.secondaryKeywords) && row0.secondaryKeywords.length >= 4);
  assert.ok(Array.isArray(row0.altPartNumbers) && row0.altPartNumbers.includes('6ES73152EH140AB0'));
  assert.ok(row0.summary && row0.summary.length > 30);
  assert.ok(Array.isArray(row0.faq) && row0.faq.length === 2);
  assert.ok(Array.isArray(row0.approvals) && row0.approvals.includes('CE'));
  assert.deepEqual(row0.replaces, ['6ES7315-2EH13-0AB0']);
  assert.deepEqual(row0.successorParts, ['6ES7515-2AM01-0AB0']);

  const seoErrors = validateSeo(
    {
      focus_keyword: row0.focusKeyword,
      secondary_keywords: row0.secondaryKeywords,
      meta_title: row0.metaTitle,
      meta_description: row0.metaDescription,
      slug: row0.slug,
      summary: row0.summary,
      description: row0.description,
      faq: row0.faq.map((f) => ({ q: f.question, a: f.answer })),
    },
    {
      name: row0.title,
      brand: row0.brandName || '',
      partNumber: row0.partNumber || '',
      modelSeries: row0.modelNumber || '',
      condition: row0.condition || 'refurbished-tested',
      warranty: row0.warranty || '',
      testMethod: row0.testMethod || '',
      specs: Object.entries(row0.specifications || {}).map(([label, value]) => ({ label, value })),
    }
  );
  assert.deepEqual(seoErrors, []);

  assert.deepEqual(parseListCell('DNV; CE; UL'), ['DNV', 'CE', 'UL']);
  assert.deepEqual(parseFaqCell('[{"q":"Voltage?","a":"24V DC"}]'), [
    { question: 'Voltage?', answer: '24V DC' },
  ]);
  assert.deepEqual(parseFaqCell('Voltage? :: 24V DC ;; Port? :: PROFINET'), [
    { question: 'Voltage?', answer: '24V DC' },
    { question: 'Port?', answer: 'PROFINET' },
  ]);

  const roundTripCsv = exportProductsToCsv([
    {
      title: 'Schneider Electric LTMR08PFM Motor Controller',
      slug: 'schneider-electric-ltmr08pfm-motor-controller',
      partNumber: 'LTMR08PFM',
      modelNumber: 'TeSys T LTMR',
      gtin: '3389119404723',
      altPartNumbers: ['LTMR 08 PFM', 'LTMR-08PFM'],
      brandName: 'Schneider Electric',
      category: { slug: 'motor-controllers' },
      coreCategory: 'Marine & Industrial Automation',
      division: 'both',
      condition: 'used-tested',
      availability: 'in-stock',
      testingStatus: 'Power-on check',
      testMethod: '100-240V AC bench power & Modbus check',
      warranty: '29 days',
      leadTime: '1-2 business days',
      originLocation: 'Bhavnagar / Alang Stock Hub',
      countryOfOrigin: 'Indonesia',
      hardwareRevision: 'PV 04',
      firmwareRevision: 'V2.6',
      weight: '0.45 kg',
      dimensions: '91 x 61 x 122 mm',
      focusKeyword: 'Schneider LTMR08PFM Motor Controller',
      secondaryKeywords: ['LTMR08PFM marine', 'TeSys T controller'],
      metaTitle: 'LTMR08PFM Schneider Electric Motor Controller | Tawwakal',
      metaDescription: 'Schneider Electric LTMR08PFM TeSys T motor controller in used condition. Request unit photos, Modbus checks and quotation from Tawwakal.',
      summary: 'Schneider Electric LTMR08PFM TeSys T motor management controller for 100-240V AC and Modbus RTU.',
      description: 'TeSys T LTMR08PFM motor controller stocked in Bhavnagar.',
      keywords: ['LTMR08PFM', 'TeSys T'],
      specifications: { Control: '100-240V AC', Protocol: 'Modbus RTU' },
      faq: [{ question: 'What control voltage does LTMR08PFM use?', answer: '100-240V AC.' }],
      approvals: ['CE', 'UL', 'CSA'],
      replaces: ['LTMR08PF'],
      successorParts: ['LTMR08PFM'],
      image: 'https://res.cloudinary.com/demo/image/upload/v1/main.jpg',
      images: ['https://res.cloudinary.com/demo/image/upload/v1/side.jpg'],
      imageAlts: ['LTMR08PFM front view', 'LTMR08PFM nameplate'],
      imageRightsConfirmed: true,
      seoApproved: true,
      status: 'published',
    },
  ]);

  const parsedRoundTrip = parseMasterCatalogueCsv(roundTripCsv);
  assert.equal(parsedRoundTrip.errors.length, 0);
  const rt = parsedRoundTrip.rows[0];
  assert.equal(rt.gtin, '3389119404723');
  assert.deepEqual(rt.altPartNumbers, ['LTMR 08 PFM', 'LTMR-08PFM']);
  assert.equal(rt.seoApproved, true);
  assert.equal(rt.faq?.[0]?.question, 'What control voltage does LTMR08PFM use?');
  assert.deepEqual(rt.approvals, ['CE', 'UL', 'CSA']);
  assert.deepEqual(rt.images, ['https://res.cloudinary.com/demo/image/upload/v1/side.jpg']);
  assert.deepEqual(rt.imageAlts, ['LTMR08PFM front view', 'LTMR08PFM nameplate']);
});

test('Site Freshness: formats global constant and per-product update dates cleanly for footer and JSON-LD', () => {
  assert.match(SITE_CONTENT_UPDATED_ISO, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(SITE_CONTENT_UPDATED_LABEL.length > 0);
  assert.deepEqual(formatSeoDisplayDate(undefined), {
    iso: SITE_CONTENT_UPDATED_ISO,
    label: SITE_CONTENT_UPDATED_LABEL,
  });
  assert.deepEqual(formatSeoDisplayDate('2026-12-15T10:30:00.000Z'), {
    iso: '2026-12-15',
    label: 'December 15, 2026',
  });

  const schemaWithDates = buildProductStructuredDataPayload(
    {
      title: 'Schneider LTMR08PFM Motor Controller',
      partNumber: 'LTMR08PFM',
      createdAt: '2026-11-01T00:00:00.000Z',
      updatedAt: '2026-12-20T00:00:00.000Z',
    },
    'schneider-electric-ltmr08pfm-motor-controller',
    []
  );
  assert.equal(schemaWithDates.primarySchema['@type'], 'WebPage');
  assert.equal(schemaWithDates.primarySchema.datePublished, '2026-11-01');
  assert.equal(schemaWithDates.primarySchema.dateModified, '2026-12-20');
});

test('category SEO profiles cover all 42 active DB/seed categories cleanly', () => {
  const extraLiveCategories = [
    { name: 'Kongsberg Marine Automation', slug: 'kongsberg-marine-automation', coreCategory: 'Marine Automation' },
    { name: 'Watch & Cabin Units', slug: 'watch-cabin-units', coreCategory: 'Marine Automation' },
    { name: 'Industrial Ethernet & Network Switches', slug: 'network-switches', coreCategory: 'Industrial Automation' },
    { name: 'PCB Boards & Spare Cards', slug: 'pcb-boards', coreCategory: 'Marine & Industrial Automation' },
    { name: 'MTL Intrinsic Safety Modules', slug: 'mtl-intrinsic-safety-modules', coreCategory: 'Industrial Automation' },
  ];

  const mergedMap = new Map();
  for (const cat of [...seedCategories, ...extraLiveCategories]) {
    mergedMap.set(cat.slug, cat);
  }
  const allCategories = Array.from(mergedMap.values());
  assert.ok(allCategories.length >= 42, `expected at least 42 categories, got ${allCategories.length}`);
  assert.equal(getCuratedCategorySlugs().length, 42, 'all 42 DB categories must have bespoke curated profiles');

  const seenH1s = new Set();
  const seenDescriptions = new Set();
  const seenTitles = new Set();
  const seenGuideLeads = new Set();

  for (const cat of allCategories) {
    const profile = getCategorySeoProfile({
      name: cat.name,
      slug: cat.slug,
      coreCategory: cat.coreCategory,
      description: cat.description,
    });
    const docTitle = formatCategoryDocumentTitle(profile.seoTitle);

    assert.ok(
      docTitle.length >= 25 && docTitle.length <= 68,
      `${cat.slug} docTitle length out of range (${docTitle.length}): ${docTitle}`
    );
    assert.ok(
      profile.seoTitle.length <= 57,
      `${cat.slug} base seoTitle exceeds 57 chars (${profile.seoTitle.length}) and would truncate: ${profile.seoTitle}`
    );
    assert.equal(
      (docTitle.match(/Tawwakal/gi) || []).length,
      1,
      `${cat.slug} docTitle must mention Tawwakal once: ${docTitle}`
    );
    assert.ok(
      profile.metaDescription.length >= 130 && profile.metaDescription.length <= 160,
      `${cat.slug} metaDescription length out of 130-160 range (${profile.metaDescription.length}): ${profile.metaDescription}`
    );
    assert.ok(!seenH1s.has(profile.h1Heading), `Duplicate H1: ${profile.h1Heading}`);
    assert.ok(!seenDescriptions.has(profile.metaDescription), `Duplicate description on ${cat.slug}`);
    assert.ok(!seenTitles.has(docTitle), `Duplicate docTitle on ${cat.slug}`);
    seenH1s.add(profile.h1Heading);
    seenDescriptions.add(profile.metaDescription);
    seenTitles.add(docTitle);

    const leadSnippet = (profile.guideParagraphs[0] || '').slice(0, 60);
    assert.ok(!seenGuideLeads.has(leadSnippet), `Repeated template guide lead on ${cat.slug}: ${leadSnippet}`);
    seenGuideLeads.add(leadSnippet);

    assert.ok(profile.heroSummary.length >= 90, `${cat.slug} heroSummary too short`);
    assert.ok(profile.keywords.length >= 12, `${cat.slug} needs >= 12 keywords, got ${profile.keywords.length}`);
    assert.ok(profile.topBrands.length >= 1, `${cat.slug} needs >= 1 topBrand`);
    assert.ok(profile.popularSeries.length >= 2, `${cat.slug} needs >= 2 popularSeries`);
    assert.ok(profile.applications.length >= 3, `${cat.slug} needs >= 3 applications`);
    assert.ok(profile.checklist.length >= 4, `${cat.slug} needs >= 4 checklist items`);
    assert.ok(profile.guideParagraphs.length >= 3, `${cat.slug} needs >= 3 unique guideParagraphs`);
    assert.ok(profile.faqs.length >= 6, `${cat.slug} needs >= 6 FAQs`);

    for (const row of profile.checklist) {
      assert.ok(row.parameter.trim().length > 0 && row.whatToVerify.trim().length > 15);
    }
    for (const faq of profile.faqs) {
      assert.ok(faq.question.trim().endsWith('?'), `${cat.slug} FAQ missing question mark: ${faq.question}`);
      assert.ok(faq.answer.trim().length >= 40, `${cat.slug} FAQ answer too short`);
    }

    const fullCopy = [
      docTitle,
      profile.metaDescription,
      profile.h1Heading,
      profile.heroSummary,
      ...profile.guideParagraphs,
      ...profile.faqs.map((f) => `${f.question} ${f.answer}`),
    ]
      .join(' ')
      .toLowerCase();
    assert.equal(fullCopy.includes('free shipping'), false, `${cat.slug} must not promise free shipping`);
    assert.equal(fullCopy.includes('100% original'), false, `${cat.slug} must not claim 100% original`);
  }
});

test('category SEO handles directory brand detection and dynamic fallback categories', () => {
  assert.equal(isDirectoryBrand('Siemens'), true);
  assert.equal(isDirectoryBrand('ABB'), true);
  assert.equal(isDirectoryBrand('Multiple OEMs'), false);
  assert.equal(isDirectoryBrand('Kongsberg Maritime'), false);

  const fallback = getCategorySeoProfile(null, 'custom-safety-relays');
  assert.equal(fallback.slug, 'custom-safety-relays');
  assert.ok(fallback.name.toLowerCase().includes('custom safety relays'));
  assert.ok(fallback.metaDescription.length >= 130 && fallback.metaDescription.length <= 160, `Fallback description length: ${fallback.metaDescription.length}`);
  assert.ok(fallback.checklist.length >= 4);
  assert.ok(fallback.faqs.length >= 4);

  const overridden = getCategorySeoProfile({
    slug: 'plc-systems',
    name: 'PLC Systems & CPU Modules',
    metaTitle: 'Custom Admin PLC Systems Title | Siemens & Modicon',
    metaDescription: 'Custom validated PLC systems meta description spanning more than one hundred thirty characters with 29-day warranty coverage.',
    h1Heading: 'Custom PLC Systems H1 Heading',
    keywords: ['custom admin plc keyword'],
  });
  assert.equal(overridden.seoTitle, 'Custom Admin PLC Systems Title | Siemens & Modicon');
  assert.ok(overridden.metaDescription.startsWith('Custom validated PLC systems'));
  assert.equal(overridden.h1Heading, 'Custom PLC Systems H1 Heading');
  assert.equal(overridden.keywords[0], 'custom admin plc keyword');
});

test('Product SEO title helper prevents duplicate Tawwakal brand suffix on approved custom titles', () => {
  const withTawwakal = buildProductSeoTitle({
    title: 'STN Atlas ZSM 401 Central Memory Module — 271.138 133/D',
    partNumber: '271.138 133/D',
    metaTitle: 'STN Atlas 271.138 133/D Central Memory Module | Tawwakal',
    seoApproved: true,
    condition: 'used-tested',
  });
  assert.deepEqual(withTawwakal, {
    absolute: 'STN Atlas 271.138 133/D Central Memory Module | Tawwakal',
  });
});

test('Marine system SEO overview, FAQs, and v3 prompt cover overlapping competitor segments cleanly', () => {
  assert.equal(PROMPT_VERSION, 'v3');
  assert.ok(SEO_SYSTEM_PROMPT.includes('Alternate Part Formats'));
  assert.ok(SEO_SYSTEM_PROMPT.includes('Marine Vessel / Industrial System Applications'));

  const omdOverview = buildProductOverview({
    title: 'Graviner MK6 Oil Mist Detector — 44782-K071-02',
    partNumber: '44782-K071-02',
    brandName: 'Graviner',
    condition: 'used-tested',
    category: { name: 'Oil Mist Detectors' },
  });
  assert.ok(omdOverview.applicationNotes.toLowerCase().includes('crankcase'));
  assert.ok(omdOverview.applicationNotes.toLowerCase().includes('nameplate'));

  const omdFaqs = buildProductFaqs({
    title: 'Graviner MK6 Oil Mist Detector — 44782-K071-02',
    partNumber: '44782-K071-02',
    brandName: 'Graviner',
    condition: 'used-tested',
    category: { name: 'Oil Mist Detectors' },
  });
  assert.ok(omdFaqs.some((f) => f.question.toLowerCase().includes('compatibility')));

  const purifierOverview = buildProductOverview({
    title: 'Alfa Laval Heatpac EHS Control Board — 3183045463',
    partNumber: '3183045463',
    brandName: 'Alfa Laval',
    condition: 'used-tested',
    category: { name: 'Controllers & Control Units' },
  });
  assert.ok(purifierOverview.applicationNotes.toLowerCase().includes('purifier'));
  assert.ok(purifierOverview.applicationNotes.toLowerCase().includes('nameplate'));
});

test('Deployment guard: keeps production indexable while blocking preview/staging deployments', () => {
  const prevVercelEnv = process.env.VERCEL_ENV;
  const prevDisable = process.env.DISABLE_INDEXING;
  try {
    delete process.env.VERCEL_ENV;
    delete process.env.DISABLE_INDEXING;
    assert.equal(isIndexableDeployment(), true);
    assert.equal(buildRobotsMetadata(true).index, true);
    assert.equal(buildRobotsMetadata(false).index, false);
    assert.equal(buildRobotsMetadata(false).follow, true);

    process.env.VERCEL_ENV = 'production';
    assert.equal(isIndexableDeployment(), true);
    assert.equal(buildRobotsMetadata(true).index, true);

    process.env.VERCEL_ENV = 'preview';
    assert.equal(isIndexableDeployment(), false);
    assert.equal(buildRobotsMetadata(true).index, false);
    assert.equal(buildRobotsMetadata(true).follow, false);

    process.env.VERCEL_ENV = 'production';
    process.env.DISABLE_INDEXING = 'true';
    assert.equal(isIndexableDeployment(), false);
    assert.equal(buildRobotsMetadata(true).index, false);
  } finally {
    if (prevVercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prevVercelEnv;
    if (prevDisable === undefined) delete process.env.DISABLE_INDEXING;
    else process.env.DISABLE_INDEXING = prevDisable;
  }
});

test('Sitemap safety: archived, research-candidate, and noindex products stay excluded from indexing', () => {
  assert.equal(
    isProductIndexable({
      title: 'Deleted Legacy Unit',
      partNumber: 'DEL-100',
      status: 'archived',
    }),
    false
  );
  assert.equal(
    isProductIndexable({
      title: 'Unpublished Draft Unit',
      partNumber: 'DRAFT-200',
      status: 'research-candidate',
    }),
    false
  );
  assert.equal(
    isProductIndexable({
      title: 'Blocked Unit',
      partNumber: 'NOIDX-300',
      status: 'published',
      noindex: true,
    }),
    false
  );
  assert.equal(
    isProductIndexable({
      title: 'MITSUBISHI QY81P OUTPUT MODULE',
      partNumber: 'QY81P',
      status: 'published',
    }),
    true
  );
});

test('Product SEO 10/10 hardening: caps custom titles without duplicate suffix, dedupes tokens, and matches hyphenated legacy slugs', () => {
  const capped = buildProductSeoTitle({
    title: 'Lenze E82EV751_4C040 8200 Vector Drive Inverter',
    partNumber: 'E82EV751_4C040',
    metaTitle: 'Lenze E82EV751_4C040 Used 8200 Vector Drive Inverter',
  });
  assert.deepEqual(capped, {
    absolute: 'Lenze E82EV751_4C040 Used 8200 Vector Drive Inverter',
  });

  const withAddedBrand = buildProductSeoTitle({
    title: 'Autronica BS-420G2 Fire Alarm Control Panel',
    partNumber: 'BS-420G2',
    metaTitle: 'Autronica BS-420G2 Fire Alarm Control Panel',
  });
  assert.deepEqual(withAddedBrand, {
    absolute: 'Autronica BS-420G2 Fire Alarm Control Panel | Tawwakal',
  });

  const dedupedToken = buildProductSeoTitle({
    title: 'Kongsberg OMC139 Wind Display',
    partNumber: 'OMC139',
    metaTitle: 'Kongsberg OMC139 OMC139 Wind Display | Tawwakal',
  });
  assert.deepEqual(dedupedToken, {
    absolute: 'Kongsberg OMC139 Wind Display | Tawwakal',
  });

  const cleanedMetaDesc = buildProductMetaDescription({
    title: 'JRCS SMS-TB650A PCB Card',
    partNumber: 'SMS-TB650A',
    metaDescription: 'JRCS SMS-TB650A — Used, 29 days warranty, Tawwakal India. Worldwide DHL/FedEx shipping. Request photos & price quote. Request quotation today.',
  });
  assert.equal(cleanedMetaDesc.includes('Request quotation today'), false);
  assert.ok(cleanedMetaDesc.includes('Request photos & price quote.'));

  assert.ok(extractPartCandidatesFromSlug('siemens-6es7-972-0aa01-0xa0-profibus-repeater').includes('6ES7 972-0AA01-0XA0'));
  assert.ok(extractPartCandidatesFromSlug('allen-bradley-150-c3nbd-smc-3-soft-starter').includes('150-C3NBD'));
});

console.log(`\nUnit Tests Summary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
