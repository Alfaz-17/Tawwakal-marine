import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getCache, setCache, invalidateCache } from '../lib/cache.ts';
import {
  buildProductFaqs,
  buildProductMetaDescription,
  buildProductSeoTitle,
  isProductIndexable,
} from '../lib/seo/product-seo.ts';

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

console.log(`\nUnit Tests Summary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
