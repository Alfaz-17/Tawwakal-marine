export const CORE_CATEGORIES = [
  'Marine Automation',
  'Industrial Automation',
  'Marine & Industrial Automation',
] as const;

export type CoreCategory = (typeof CORE_CATEGORIES)[number];
export type ProductDivision = 'marine-automation' | 'industrial-automation' | 'both';
export type CategoryDivision = 'marine' | 'industrial' | 'both';

export const CORE_CATEGORY_DIVISION_MAP: Record<
  CoreCategory,
  { productDivision: ProductDivision; categoryDivision: CategoryDivision; label: string }
> = {
  'Marine Automation': {
    productDivision: 'marine-automation',
    categoryDivision: 'marine',
    label: 'Marine Automation Only',
  },
  'Industrial Automation': {
    productDivision: 'industrial-automation',
    categoryDivision: 'industrial',
    label: 'Industrial Automation Only',
  },
  'Marine & Industrial Automation': {
    productDivision: 'both',
    categoryDivision: 'both',
    label: 'Marine & Industrial Automation (Fits Both)',
  },
};

const DISALLOWED_TOKENS = new Set([
  'other',
  'others',
  'other-parts',
  'other-equipment',
  'misc',
  'miscellaneous',
  'general',
  'general-hardware',
  'general-parts',
  'uncategorized',
  'unclassified',
  'unknown',
  'none',
  'na',
]);

/**
 * Legacy mechanical/consumable category slugs outside pure Marine/Industrial Automation.
 * Excluded by default during CSV import unless explicitly remapped to a valid automation category.
 */
export const NON_AUTOMATION_CATEGORY_SLUGS = new Set([
  'pump-spares',
  'seals-gaskets',
  'seal-repair-kits',
  'marine-filters',
  'hvac-refrigeration',
  'heaters',
  'injectors',
  'pressure-gauges',
  'oil-separators',
  'bulbs-lamps',
]);

/**
 * Automation subcategories whose hardware is routinely deployed across both marine vessels
 * and shore-side industrial plants.
 */
export const DUAL_SECTOR_AUTOMATION_SLUGS = new Set([
  'vfd-inverters',
  'ac-dc-drives',
  'controllers',
  'power-supplies',
  'transmitters',
  'control-valves',
  'solenoid-valves',
  'sensors',
  'adapters',
  'amplifiers',
  'transistors',
  'cables-connectors',
]);

export function normalizeSlugToken(raw?: string | null): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[&_]+/g, ' ')
    .replace(/[^a-z0-9\s-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Returns true if the supplied category name, slug, or sector explicitly represents
 * "Other" / "Misc" / non-automation catch-all buckets.
 */
export function isDisallowedOtherLabel(raw?: string | null): boolean {
  const token = normalizeSlugToken(raw);
  if (!token) return false;
  return DISALLOWED_TOKENS.has(token);
}

/**
 * Normalizes any Core Category, sector label, or division string into one of the three
 * approved automation sectors, or null if disallowed/unrecognized.
 */
export function normalizeCoreCategory(raw?: string | null): CoreCategory | null {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  if (isDisallowedOtherLabel(trimmed) && normalizeSlugToken(trimmed) !== 'general') {
    return null;
  }

  const token = trimmed.toLowerCase().replace(/\s+/g, ' ');
  const slugToken = normalizeSlugToken(trimmed);

  if (
    token === 'marine & industrial automation' ||
    token === 'marine and industrial automation' ||
    token === 'marine & industrial' ||
    token === 'marine and industrial' ||
    token === 'both (industrial & marine)' ||
    token === 'both' ||
    slugToken === 'marine-industrial-automation' ||
    slugToken === 'marine-and-industrial-automation' ||
    slugToken === 'marine-industrial' ||
    slugToken === 'both' ||
    slugToken === 'general' ||
    slugToken === 'general-both'
  ) {
    return 'Marine & Industrial Automation';
  }

  if (
    token === 'marine automation' ||
    token === 'marine automation only' ||
    slugToken === 'marine-automation' ||
    slugToken === 'marine-automation-only' ||
    slugToken === 'marine'
  ) {
    return 'Marine Automation';
  }

  if (
    token === 'industrial automation' ||
    token === 'industrial automation only' ||
    slugToken === 'industrial-automation' ||
    slugToken === 'industrial-automation-only' ||
    slugToken === 'industrial'
  ) {
    return 'Industrial Automation';
  }

  return null;
}

export function normalizeProductDivision(raw?: string | null): ProductDivision | null {
  const core = normalizeCoreCategory(raw);
  if (!core) return null;
  return CORE_CATEGORY_DIVISION_MAP[core].productDivision;
}

export function coreCategoryFromProductDivision(division?: string | null): CoreCategory | null {
  return normalizeCoreCategory(division);
}

export function productDivisionFromCoreCategory(coreCategory: CoreCategory): ProductDivision {
  return CORE_CATEGORY_DIVISION_MAP[coreCategory].productDivision;
}

export function categoryDivisionFromCoreCategory(coreCategory: CoreCategory): CategoryDivision {
  return CORE_CATEGORY_DIVISION_MAP[coreCategory].categoryDivision;
}

export function resolveAutomationClassification(input: {
  coreCategory?: string | null;
  division?: string | null;
  categoryCoreCategory?: string | null;
}): {
  coreCategory: CoreCategory | null;
  division: ProductDivision | null;
  error?: string;
} {
  if (isDisallowedOtherLabel(input.coreCategory) || isDisallowedOtherLabel(input.division)) {
    return {
      coreCategory: null,
      division: null,
      error: 'Only Marine Automation, Industrial Automation, and Marine & Industrial Automation are permitted ("Other" is not allowed).',
    };
  }

  const fromExplicitCore = normalizeCoreCategory(input.coreCategory);
  const fromDivisionCore = normalizeCoreCategory(input.division);
  const fromDivisionProd = normalizeProductDivision(input.division);
  const fromCategory = normalizeCoreCategory(input.categoryCoreCategory);

  const resolvedCore = fromExplicitCore || fromDivisionCore || fromCategory;
  if (!resolvedCore) {
    return {
      coreCategory: null,
      division: null,
      error: 'Missing valid automation sector (must be Marine Automation, Industrial Automation, or Marine & Industrial Automation).',
    };
  }

  // If explicit division was supplied (including 'both' for dual-sector products), respect it;
  // otherwise derive division strictly from the resolved Core Category.
  const resolvedDivision = fromDivisionProd || CORE_CATEGORY_DIVISION_MAP[resolvedCore].productDivision;

  return {
    coreCategory: resolvedCore,
    division: resolvedDivision,
  };
}
