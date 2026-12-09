export const MASTER_CATALOGUE_HEADERS = [
  'title',
  'slug',
  'partNumber',
  'modelNumber',
  'sku',
  'brandName',
  'categorySlug',
  'coreCategory',
  'division',
  'condition',
  'availability',
  'testingStatus',
  'warranty',
  'originLocation',
  'description',
  'metaTitle',
  'metaDescription',
  'keywords',
  'specifications',
  'datasheetUrl',
  'verificationSource',
  'image',
  'imageRightsConfirmed',
  'status',
] as const;

export type CatalogueRowInput = {
  title: string;
  slug?: string;
  partNumber?: string;
  modelNumber?: string;
  sku?: string;
  brandName?: string;
  categorySlug?: string;
  coreCategory?: string;
  division?: string;
  condition?: string;
  availability?: 'in-stock' | 'on-demand' | 'out-of-stock';
  testingStatus?: string;
  warranty?: string;
  originLocation?: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  specifications?: Record<string, string>;
  datasheetUrl?: string;
  verificationSource?: string;
  image?: string;
  imageRightsConfirmed?: boolean;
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
 * including all SEO and technical specification fields.
 * Starter rows use `research-candidate` status so unverified items stay hidden until verified.
 */
export function generateMasterCatalogueCsvTemplate(): string {
  const sampleRows = [
    [
      'Siemens Simatic S7-300 CPU 315-2 PN/DP (Example Candidate)',
      'siemens-s7-300-cpu-6es7315-2eh14-0ab0',
      '6ES7315-2EH14-0AB0',
      'CPU 315-2 PN/DP',
      '',
      'Siemens',
      'plc-systems',
      'Industrial Automation',
      'industrial-automation',
      'refurbished-tested',
      'on-demand',
      '100% Bench & I/O Tested',
      '12 Months Technical Warranty',
      'Bhavnagar / Alang Stock Hub',
      'Verify OEM datasheet, serial plate, and unit photo before changing status to published.',
      '6ES7315-2EH14-0AB0 Siemens Simatic S7-300 CPU 315-2 PN/DP',
      '6ES7315-2EH14-0AB0 Siemens S7-300 CPU module available for B2B sourcing and express dispatch.',
      'Siemens S7-300;6ES7315-2EH14-0AB0;PLC CPU;Simatic',
      'Supply Voltage: 24V DC; Interface: PROFINET / MPI / DP; Work Memory: 384 KB',
      '',
      'OEM Catalog Verification Required',
      '',
      'false',
      'research-candidate',
    ],
    [
      'Graviner Oil Mist Detector Control Unit (Example Candidate)',
      'graviner-mark-6-oil-mist-detector-mk6',
      'MK6-CONTROL',
      'Mark 6',
      '',
      'Graviner',
      'oil-mist-detectors',
      'Marine Automation',
      'marine-automation',
      'used-tested',
      'on-demand',
      'Visual & Bench Verification Prior to Dispatch',
      '12 Months Technical Warranty',
      'Bhavnagar / Alang Stock Hub',
      'Verify exact part revision, voltage, and unit photo before publishing.',
      'Graviner Mark 6 Oil Mist Detector (MK6-CONTROL) Marine OMD',
      'Graviner Mark 6 marine engine crankcase oil mist detector spare unit for B2B quotation.',
      'Graviner Mark 6;Oil Mist Detector;Marine OMD',
      'Application: Two-Stroke & Four-Stroke Marine Diesel; System: Crankcase OMD',
      '',
      'OEM Manual Verification Required',
      '',
      'false',
      'research-candidate',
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
    p.brandName || p.brand?.name || '',
    p.category?.slug || '',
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
    p.warranty || '',
    p.originLocation || '',
    p.description || '',
    p.metaTitle || '',
    p.metaDescription || '',
    Array.isArray(p.keywords) ? p.keywords.join('; ') : '',
    formatSpecificationsCell(p.specifications),
    p.datasheetUrl || '',
    p.verificationSource || '',
    p.image || '',
    p.imageRightsConfirmed ? 'true' : 'false',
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
    const status = (VALID_STATUSES.has(rawStatus) ? rawStatus : 'research-candidate') as CatalogueRowInput['status'];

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

    const specifications = parseSpecificationsCell(getCell(rawRow, 'specifications', 'specs'));
    const imageRightsConfirmed = parseBooleanCell(getCell(rawRow, 'imageRightsConfirmed', 'imageRights'));

    parsedRows.push({
      title,
      slug: getCell(rawRow, 'slug', 'urlSlug') || undefined,
      partNumber: getCell(rawRow, 'partNumber', 'partNo', 'mpn') || undefined,
      modelNumber: getCell(rawRow, 'modelNumber', 'model') || undefined,
      sku: getCell(rawRow, 'sku') || undefined,
      brandName: getCell(rawRow, 'brandName', 'brand', 'manufacturer') || undefined,
      categorySlug: getCell(rawRow, 'categorySlug', 'category') || undefined,
      coreCategory,
      division,
      condition,
      availability,
      testingStatus: getCell(rawRow, 'testingStatus') || undefined,
      warranty: getCell(rawRow, 'warranty') || undefined,
      originLocation: getCell(rawRow, 'originLocation', 'location') || undefined,
      description: getCell(rawRow, 'description') || undefined,
      metaTitle: getCell(rawRow, 'metaTitle', 'seoTitle') || undefined,
      metaDescription: getCell(rawRow, 'metaDescription', 'seoDescription') || undefined,
      keywords,
      specifications,
      datasheetUrl: getCell(rawRow, 'datasheetUrl', 'datasheet') || undefined,
      verificationSource: getCell(rawRow, 'verificationSource', 'source') || undefined,
      image: getCell(rawRow, 'image', 'imageUrl') || undefined,
      ...(imageRightsConfirmed !== undefined ? { imageRightsConfirmed } : {}),
      status,
    });
  }

  return { rows: parsedRows, errors };
}
