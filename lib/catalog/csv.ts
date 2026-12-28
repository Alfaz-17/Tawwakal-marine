export const MASTER_CATALOGUE_HEADERS = [
  'title',
  'slug',
  'partNumber',
  'modelNumber',
  'sku',
  'gtin',
  'altPartNumbers',
  'brandName',
  'categorySlug',
  'coreCategory',
  'division',
  'condition',
  'availability',
  'testingStatus',
  'testMethod',
  'warranty',
  'leadTime',
  'originLocation',
  'countryOfOrigin',
  'hardwareRevision',
  'firmwareRevision',
  'weight',
  'dimensions',
  'focusKeyword',
  'secondaryKeywords',
  'metaTitle',
  'metaDescription',
  'summary',
  'description',
  'keywords',
  'specifications',
  'faq',
  'approvals',
  'replaces',
  'successorParts',
  'datasheetUrl',
  'verificationSource',
  'image',
  'images',
  'imageAlts',
  'imageRightsConfirmed',
  'seoApproved',
  'status',
] as const;

export type CatalogueFaqInput = {
  question: string;
  answer: string;
};

export type CatalogueRowInput = {
  title: string;
  slug?: string;
  partNumber?: string;
  modelNumber?: string;
  sku?: string;
  gtin?: string;
  altPartNumbers?: string[];
  brandName?: string;
  categorySlug?: string;
  coreCategory?: string;
  division?: string;
  condition?: string;
  availability?: 'in-stock' | 'on-demand' | 'out-of-stock';
  testingStatus?: string;
  testMethod?: string;
  warranty?: string;
  leadTime?: string;
  originLocation?: string;
  countryOfOrigin?: string;
  hardwareRevision?: string;
  firmwareRevision?: string;
  weight?: string;
  dimensions?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  metaTitle?: string;
  metaDescription?: string;
  summary?: string;
  description?: string;
  keywords?: string[];
  specifications?: Record<string, string>;
  faq?: CatalogueFaqInput[];
  approvals?: string[];
  replaces?: string[];
  successorParts?: string[];
  datasheetUrl?: string;
  verificationSource?: string;
  image?: string;
  images?: string[];
  imageAlts?: string[];
  imageRightsConfirmed?: boolean;
  seoApproved?: boolean;
  status?: 'research-candidate' | 'verified' | 'published' | 'archived';
};

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatSpecificationsCell(specs?: Record<string, any>): string {
  if (!specs || typeof specs !== 'object') return '';
  const entries = Object.entries(specs)
    .filter(([k, v]) => String(k).trim() && v !== null && v !== undefined && String(v).trim())
    .map(([k, v]) => `${String(k).trim()}: ${String(v).trim()}`);
  return entries.join('; ');
}

/**
 * Generates an import-ready CSV template matching the Master Product Catalogue structure
 * including all SEO, AEO, GEO, and technical specification fields.
 * Starter rows default to `published` status (storefront visibility still requires a real product image).
 */
export function generateMasterCatalogueCsvTemplate(): string {
  const sampleRows = [
    [
      'Siemens Simatic S7-300 CPU 315-2 PN/DP — 6ES7315-2EH14-0AB0',
      'siemens-simatic-s7-300-cpu-6es7315-2eh14-0ab0',
      '6ES7315-2EH14-0AB0',
      'CPU 315-2 PN/DP',
      '',
      '',
      '6ES73152EH140AB0; 6ES7 315-2EH14-0AB0',
      'Siemens',
      'plc-systems',
      'Industrial Automation',
      'industrial-automation',
      'refurbished-tested',
      'on-demand',
      'Power-on & PROFINET port bench check',
      '24V DC bench power & I/O communication verification',
      '29 days',
      '2-4 business days dispatch confirmation',
      'Bhavnagar / Alang Stock Hub, Gujarat, India',
      'Germany',
      'E-Stand 04',
      'V3.2',
      '0.34 kg',
      '40 x 125 x 130 mm',
      'Siemens 6ES7315-2EH14-0AB0 PLC CPU',
      '6ES7315-2EH14-0AB0 price India; Siemens S7-300 CPU 315-2 PN/DP; 6ES7315-2EH14-0AB0 replacement; SIMATIC S7-300 PROFINET CPU',
      '6ES7315-2EH14-0AB0 Siemens S7-300 CPU Module | Tawwakal',
      '6ES7315-2EH14-0AB0 Siemens Simatic S7-300 CPU 315-2 PN/DP in refurbished condition. Request availability, unit photos & quotation from Tawwakal.',
      'Tawwakal Marine & Automation supplies the Siemens 6ES7315-2EH14-0AB0 SIMATIC S7-300 CPU 315-2 PN/DP controller for marine and industrial automation systems from Bhavnagar, India.',
      'Siemens 6ES7315-2EH14-0AB0 SIMATIC S7-300 central processing unit (CPU 315-2 PN/DP) supplied in refurbished-tested condition. Supports 24V DC power input, 384 KB work memory, and MPI/DP plus PROFINET Ethernet interfaces. Verify hardware E-Stand and firmware revision on unit nameplate before ordering.',
      'Siemens S7-300;6ES7315-2EH14-0AB0;PLC CPU;Simatic;PROFINET',
      'Series: SIMATIC S7-300; Supply Voltage: 24 V DC; Interface: PROFINET / MPI / PROFIBUS DP; Work Memory: 384 KB',
      JSON.stringify([
        {
          question: 'What interfaces does Siemens 6ES7315-2EH14-0AB0 include?',
          answer: 'It features a combined MPI/DP port and an Ethernet/PROFINET interface supporting 24V DC cabinet operation.',
        },
        {
          question: 'Can you share label and hardware revision photos for 6ES7315-2EH14-0AB0?',
          answer: 'Yes. Submit a Quick Enquiry to confirm availability, E-Stand hardware revision, and unedited unit photographs.',
        },
      ]),
      'CE; UL; cULus',
      '6ES7315-2EH13-0AB0',
      '6ES7515-2AM01-0AB0',
      '',
      'OEM Siemens S7-300 Datasheet + Physical Label Verification',
      '',
      '',
      '',
      'false',
      'false',
      'published',
    ],
    [
      'Graviner Mark 6 Marine Oil Mist Detector Control Unit — MK6-CONTROL',
      'graviner-mark-6-oil-mist-detector-mk6-control',
      'MK6-CONTROL',
      'Mark 6',
      '',
      '',
      'MK6 CONTROL; Graviner Mk6',
      'Graviner',
      'oil-mist-detectors',
      'Marine Automation',
      'marine-automation',
      'used-tested',
      'on-demand',
      'Visual & power-up inspection prior to dispatch',
      '',
      '29 days',
      'Quote confirmed upon availability check',
      'Bhavnagar / Alang Stock Hub, Gujarat, India',
      'United Kingdom',
      '',
      '',
      '',
      '',
      'Graviner MK6-CONTROL Oil Mist Detector',
      'Graviner Mark 6 OMD spare; MK6-CONTROL marine engine detector; two-stroke crankcase oil mist monitor; Graviner MK6-CONTROL quotation',
      'MK6-CONTROL Graviner Mark 6 Oil Mist Detector | Tawwakal',
      'MK6-CONTROL Graviner Mark 6 marine engine crankcase oil mist detector in used condition. Request unit photos, testing details and quotation from Tawwakal.',
      'Graviner Mark 6 (MK6-CONTROL) marine crankcase oil mist detector control unit supplied in used-tested condition for two-stroke and four-stroke ship engines by Tawwakal Marine & Automation.',
      'Graviner MK6-CONTROL Mark 6 marine engine crankcase oil mist detector unit for shipboard safety monitoring. Verify exact module part code, PCB revision, and supply voltage suffix on your engine-room unit before ordering.',
      'Graviner Mark 6;MK6-CONTROL;Oil Mist Detector;Marine OMD',
      'Application: Two-Stroke & Four-Stroke Marine Diesel; System: Crankcase Oil Mist Detection',
      JSON.stringify([
        {
          question: 'What marine engines use the Graviner Mark 6 (MK6-CONTROL) OMD?',
          answer: 'The Graviner Mark 6 system monitors crankcase oil mist concentration on two-stroke and four-stroke marine propulsion and auxiliary diesel engines.',
        },
        {
          question: 'How do I confirm MK6-CONTROL PCB and revision compatibility?',
          answer: 'Include your existing nameplate or PCB part number in a Quick Enquiry so we can match unit photos and revision details.',
        },
      ]),
      'DNV; Lloyd\'s Register; ABS',
      'Mark 5',
      'MK7',
      '',
      'OEM Graviner Mark 6 Manual Verification Required',
      '',
      '',
      '',
      'false',
      'false',
      'published',
    ],
  ];

  const lines = [
    MASTER_CATALOGUE_HEADERS.map(escapeCsvCell).join(','),
    ...sampleRows.map(row => row.map(escapeCsvCell).join(',')),
  ];

  return lines.join('\r\n');
}

export function exportProductsToCsv(products: any[]): string {
  const rows = (products || []).map(p => [
    p.title || '',
    p.slug || '',
    p.partNumber || '',
    p.modelNumber || '',
    p.sku || '',
    p.gtin || '',
    Array.isArray(p.altPartNumbers) && p.altPartNumbers.length
      ? p.altPartNumbers.join('; ')
      : Array.isArray(p.alternatePartNumbers)
        ? p.alternatePartNumbers.join('; ')
        : '',
    p.brandName || p.brand?.name || '',
    p.category?.slug || p.categorySlug || '',
    p.coreCategory || p.category?.coreCategory || '',
    p.division ||
      (p.coreCategory === 'Marine Automation'
        ? 'marine-automation'
        : p.coreCategory === 'Industrial Automation'
          ? 'industrial-automation'
          : 'both'),
    p.condition || 'used-tested',
    p.availability || 'on-demand',
    p.testingStatus || '',
    p.testMethod || '',
    p.warranty || '29 days',
    p.leadTime || '',
    p.originLocation || '',
    p.countryOfOrigin || '',
    p.hardwareRevision || '',
    p.firmwareRevision || '',
    p.weight || '',
    p.dimensions || '',
    p.focusKeyword || '',
    Array.isArray(p.secondaryKeywords) ? p.secondaryKeywords.join('; ') : '',
    p.metaTitle || '',
    p.metaDescription || '',
    p.summary || '',
    p.description || '',
    Array.isArray(p.keywords) ? p.keywords.join('; ') : '',
    formatSpecificationsCell(p.specifications),
    Array.isArray(p.faq) && p.faq.length > 0 ? JSON.stringify(p.faq) : '',
    Array.isArray(p.approvals) ? p.approvals.join('; ') : '',
    Array.isArray(p.replaces) ? p.replaces.join('; ') : '',
    Array.isArray(p.successorParts) ? p.successorParts.join('; ') : '',
    p.datasheetUrl || '',
    p.verificationSource || '',
    p.image || '',
    Array.isArray(p.images) ? p.images.join('; ') : '',
    Array.isArray(p.imageAlts) ? p.imageAlts.join('; ') : '',
    p.imageRightsConfirmed ? 'true' : 'false',
    p.seoApproved ? 'true' : 'false',
    p.status || 'published',
  ]);

  const lines = [
    MASTER_CATALOGUE_HEADERS.map(escapeCsvCell).join(','),
    ...rows.map(row => row.map(cell => escapeCsvCell(String(cell ?? ''))).join(',')),
  ];

  return lines.join('\r\n');
}

export function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  const normalized = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    const next = normalized[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentCell.trim());
      if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
      currentRow = [];
      currentCell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentCell.trim());
      if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  currentRow.push(currentCell.trim());
  if (currentRow.some(cell => cell !== '')) {
    rows.push(currentRow);
  }

  return rows;
}

const VALID_STATUSES = new Set(['research-candidate', 'verified', 'published', 'archived']);
const VALID_AVAILABILITY = new Set(['in-stock', 'on-demand', 'out-of-stock']);
const VALID_CONDITIONS = new Set([
  'new-unused',
  'refurbished-tested',
  'brand-new-sealed',
  'new-open-box',
  'used-tested',
  'reconditioned',
]);
const VALID_DIVISIONS = new Set(['industrial-automation', 'marine-automation', 'both']);

function normalizeHeaderKey(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Parses `specifications` from either a JSON object string or `Key: Value; Key2: Value2` pairs.
 */
export function parseSpecificationsCell(raw: string): Record<string, string> | undefined {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const result: Record<string, string> = {};
        for (const [k, v] of Object.entries(parsed)) {
          const cleanKey = String(k).trim();
          const cleanVal = v !== null && v !== undefined ? String(v).trim() : '';
          if (cleanKey && cleanVal) {
            result[cleanKey] = cleanVal;
          }
        }
        return Object.keys(result).length > 0 ? result : undefined;
      }
    } catch {
      // Fall through to key:value parsing
    }
  }

  const result: Record<string, string> = {};
  const pairs = trimmed.split(/[;\n|]/).map(s => s.trim()).filter(Boolean);
  for (const pair of pairs) {
    const colonIdx = pair.indexOf(':');
    const eqIdx = pair.indexOf('=');
    const sepIdx =
      colonIdx !== -1 && (eqIdx === -1 || colonIdx < eqIdx)
        ? colonIdx
        : eqIdx;
    if (sepIdx <= 0) continue;

    const key = pair.slice(0, sepIdx).trim();
    const val = pair.slice(sepIdx + 1).trim();
    if (key && val) {
      result[key] = val;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

export function parseListCell(raw: string): string[] {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(x => String(x || '').trim()).filter(Boolean);
      }
    } catch {
      // fall through
    }
  }
  return trimmed.split(/[;\n|]/).map(x => x.trim()).filter(Boolean);
}

/**
 * Parses `faq` from JSON (`[{"question":"...","answer":"..."}]` or `[{"q":"...","a":"..."}]`)
 * or delimited text pairs (`Question 1? :: Answer 1 ;; Question 2? :: Answer 2`).
 */
export function parseFaqCell(raw: string): CatalogueFaqInput[] {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item: any) => ({
            question: String(item?.question ?? item?.q ?? '').trim(),
            answer: String(item?.answer ?? item?.a ?? '').trim(),
          }))
          .filter(item => item.question && item.answer);
      }
    } catch {
      // fall through
    }
  }

  return trimmed
    .split(/;;|\|\||\n\s*\n/)
    .map(block => {
      const cleanBlock = block.trim();
      if (!cleanBlock) return null;
      const sepMatch = cleanBlock.match(/^([\s\S]*?)(?:::|\|)([\s\S]+)$/);
      if (!sepMatch) return null;
      const question = sepMatch[1].replace(/^Q:\s*/i, '').trim();
      const answer = sepMatch[2].replace(/^A:\s*/i, '').trim();
      return question && answer ? { question, answer } : null;
    })
    .filter((item): item is CatalogueFaqInput => Boolean(item));
}

function parseBooleanCell(raw: string): boolean | undefined {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'true' || val === '1' || val === 'yes') return true;
  if (val === 'false' || val === '0' || val === 'no') return false;
  return undefined;
}

function normalizeCoreCategoryCell(rawCore: string, rawDivision: string): {
  coreCategory?: string;
  division?: CatalogueRowInput['division'];
} {
  const coreNorm = rawCore.trim().toLowerCase();
  const divNorm = rawDivision.trim().toLowerCase().replace(/\s+/g, '-');

  let division: CatalogueRowInput['division'] | undefined;
  if (divNorm === 'marine-automation' || divNorm === 'marine' || divNorm === 'marine-automation-only') {
    division = 'marine-automation';
  } else if (divNorm === 'industrial-automation' || divNorm === 'industrial' || divNorm === 'industrial-automation-only') {
    division = 'industrial-automation';
  } else if (
    divNorm === 'both' ||
    divNorm === 'marine-&-industrial-automation' ||
    divNorm === 'marine-and-industrial-automation' ||
    divNorm === 'marine-&-industrial'
  ) {
    division = 'both';
  }

  let coreCategory: string | undefined;
  if (
    coreNorm === 'marine & industrial automation' ||
    coreNorm === 'marine and industrial automation' ||
    coreNorm === 'marine & industrial' ||
    coreNorm === 'both'
  ) {
    coreCategory = 'Marine & Industrial Automation';
  } else if (coreNorm === 'marine automation' || coreNorm === 'marine') {
    coreCategory = 'Marine Automation';
  } else if (coreNorm === 'industrial automation' || coreNorm === 'industrial') {
    coreCategory = 'Industrial Automation';
  } else if (rawCore.trim()) {
    coreCategory = rawCore.trim();
  }

  if (!division && coreCategory) {
    if (coreCategory === 'Marine Automation') division = 'marine-automation';
    else if (coreCategory === 'Industrial Automation') division = 'industrial-automation';
    else if (coreCategory === 'Marine & Industrial Automation') division = 'both';
  }

  if (!coreCategory && division) {
    if (division === 'marine-automation') coreCategory = 'Marine Automation';
    else if (division === 'industrial-automation') coreCategory = 'Industrial Automation';
    else if (division === 'both') coreCategory = 'Marine & Industrial Automation';
  }

  return { coreCategory, division };
}

export function parseMasterCatalogueCsv(csvText: string): {
  rows: CatalogueRowInput[];
  errors: Array<{ line: number; message: string }>;
} {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    return { rows: [], errors: [{ line: 1, message: 'CSV must include a header row and at least one data row.' }] };
  }

  const rawHeaders = matrix[0];
  const headerMap = new Map<string, number>();
  rawHeaders.forEach((h, idx) => {
    headerMap.set(normalizeHeaderKey(h), idx);
  });

  const getCell = (row: string[], ...keys: string[]) => {
    for (const k of keys) {
      const idx = headerMap.get(normalizeHeaderKey(k));
      if (idx !== undefined && row[idx]) return row[idx].trim();
    }
    return '';
  };

  const parsedRows: CatalogueRowInput[] = [];
  const errors: Array<{ line: number; message: string }> = [];

  for (let i = 1; i < matrix.length; i++) {
    const rawRow = matrix[i];
    const lineNum = i + 1;

    const title = getCell(rawRow, 'title', 'productName', 'name');
    if (!title) {
      errors.push({ line: lineNum, message: 'Skipped row with missing title.' });
      continue;
    }

    const rawStatus = getCell(rawRow, 'status').toLowerCase().replace(/\s+/g, '-');
    const status = (VALID_STATUSES.has(rawStatus) ? rawStatus : 'published') as CatalogueRowInput['status'];

    const rawAvailability = getCell(rawRow, 'availability').toLowerCase().replace(/\s+/g, '-');
    const availability = (VALID_AVAILABILITY.has(rawAvailability) ? rawAvailability : 'on-demand') as CatalogueRowInput['availability'];

    const rawCondition = getCell(rawRow, 'condition').toLowerCase().replace(/\s+/g, '-');
    const condition = VALID_CONDITIONS.has(rawCondition) ? rawCondition : 'used-tested';

    const rawCore = getCell(rawRow, 'coreCategory', 'sector');
    const rawDivision = getCell(rawRow, 'division');
    const { coreCategory, division } = normalizeCoreCategoryCell(rawCore, rawDivision);

    const rawKeywords = getCell(rawRow, 'keywords', 'tags');
    const keywords = rawKeywords
      ? rawKeywords.split(/[;|,]/).map(k => k.trim()).filter(Boolean)
      : [];

    const altPartNumbers = parseListCell(getCell(rawRow, 'altPartNumbers', 'alternatePartNumbers', 'altParts'));
    const secondaryKeywords = parseListCell(getCell(rawRow, 'secondaryKeywords'));
    const approvals = parseListCell(getCell(rawRow, 'approvals', 'certifications'));
    const replaces = parseListCell(getCell(rawRow, 'replaces'));
    const successorParts = parseListCell(getCell(rawRow, 'successorParts', 'successors'));
    const images = parseListCell(getCell(rawRow, 'images', 'galleryImages', 'additionalImages'));
    const imageAlts = parseListCell(getCell(rawRow, 'imageAlts', 'imageAltTexts'));
    const faq = parseFaqCell(getCell(rawRow, 'faq', 'faqs'));

    const specifications = parseSpecificationsCell(getCell(rawRow, 'specifications', 'specs'));
    const imageRightsConfirmed = parseBooleanCell(getCell(rawRow, 'imageRightsConfirmed', 'imageRights'));
    const seoApproved = parseBooleanCell(getCell(rawRow, 'seoApproved'));

    parsedRows.push({
      title,
      slug: getCell(rawRow, 'slug', 'urlSlug') || undefined,
      partNumber: getCell(rawRow, 'partNumber', 'partNo', 'mpn') || undefined,
      modelNumber: getCell(rawRow, 'modelNumber', 'model') || undefined,
      sku: getCell(rawRow, 'sku') || undefined,
      gtin: getCell(rawRow, 'gtin', 'ean', 'gtin13') || undefined,
      ...(altPartNumbers.length > 0 ? { altPartNumbers } : {}),
      brandName: getCell(rawRow, 'brandName', 'brand', 'manufacturer') || undefined,
      categorySlug: getCell(rawRow, 'categorySlug', 'category') || undefined,
      coreCategory,
      division,
      condition,
      availability,
      testingStatus: getCell(rawRow, 'testingStatus') || undefined,
      testMethod: getCell(rawRow, 'testMethod') || undefined,
      warranty: getCell(rawRow, 'warranty') || undefined,
      leadTime: getCell(rawRow, 'leadTime') || undefined,
      originLocation: getCell(rawRow, 'originLocation', 'location') || undefined,
      countryOfOrigin: getCell(rawRow, 'countryOfOrigin', 'originCountry') || undefined,
      hardwareRevision: getCell(rawRow, 'hardwareRevision', 'hwRev') || undefined,
      firmwareRevision: getCell(rawRow, 'firmwareRevision', 'fwRev') || undefined,
      weight: getCell(rawRow, 'weight') || undefined,
      dimensions: getCell(rawRow, 'dimensions') || undefined,
      focusKeyword: getCell(rawRow, 'focusKeyword', 'primaryKeyword') || undefined,
      ...(secondaryKeywords.length > 0 ? { secondaryKeywords } : {}),
      metaTitle: getCell(rawRow, 'metaTitle', 'seoTitle') || undefined,
      metaDescription: getCell(rawRow, 'metaDescription', 'seoDescription') || undefined,
      summary: getCell(rawRow, 'summary', 'aiSummary', 'aeoSummary') || undefined,
      description: getCell(rawRow, 'description') || undefined,
      keywords,
      specifications,
      ...(faq.length > 0 ? { faq } : {}),
      ...(approvals.length > 0 ? { approvals } : {}),
      ...(replaces.length > 0 ? { replaces } : {}),
      ...(successorParts.length > 0 ? { successorParts } : {}),
      datasheetUrl: getCell(rawRow, 'datasheetUrl', 'datasheet') || undefined,
      verificationSource: getCell(rawRow, 'verificationSource', 'source') || undefined,
      image: getCell(rawRow, 'image', 'imageUrl') || undefined,
      ...(images.length > 0 ? { images } : {}),
      ...(imageAlts.length > 0 ? { imageAlts } : {}),
      ...(imageRightsConfirmed !== undefined ? { imageRightsConfirmed } : {}),
      ...(seoApproved !== undefined ? { seoApproved } : {}),
      status,
    });
  }

  return { rows: parsedRows, errors };
}
