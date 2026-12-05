"use client"

import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  SlidersHorizontal,
  Ban,
} from 'lucide-react';
import api from '@/lib/api';
import {
  CatalogueRowInput,
  exportProductsToCsv,
  generateMasterCatalogueCsvTemplate,
  parseMasterCatalogueCsv,
} from '@/lib/catalog/csv';
import {
  CORE_CATEGORIES,
  CoreCategory,
  isDisallowedOtherLabel,
  NON_AUTOMATION_CATEGORY_SLUGS,
  normalizeCoreCategory,
  normalizeSlugToken,
  productDivisionFromCoreCategory,
  resolveAutomationClassification,
} from '@/lib/catalog/taxonomy';

interface CategoryRecord {
  _id: string;
  name: string;
  slug?: string;
  coreCategory?: string;
}

interface ProductCsvImportProps {
  products?: any[];
  categories?: CategoryRecord[];
  onImported: () => void;
}

interface GroupMappingRule {
  coreCategory: CoreCategory;
  categorySlug: string;
  skip: boolean;
}

interface PreparedImportRow {
  sourceIndex: number;
  rawCategoryKey: string;
  row: CatalogueRowInput;
  resolvedCore: CoreCategory | null;
  resolvedCategorySlug: string;
  skipReason?: string;
  willImport: boolean;
}

export function ProductCsvImport({
  products = [],
  categories: propCategories,
  onImported,
}: ProductCsvImportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parsedRows, setParsedRows] = useState<CatalogueRowInput[]>([]);
  const [parseErrors, setParseErrors] = useState<Array<{ line: number; message: string }>>([]);
  const [fetchedCategories, setFetchedCategories] = useState<CategoryRecord[]>([]);

  // Category customization & filtering state
  const [includedSectors, setIncludedSectors] = useState<Set<CoreCategory>>(
    () => new Set(CORE_CATEGORIES)
  );
  const [excludeNonAutomation, setExcludeNonAutomation] = useState(true);
  const [globalCoreOverride, setGlobalCoreOverride] = useState<'' | CoreCategory>('');
  const [groupMappings, setGroupMappings] = useState<Record<string, GroupMappingRule>>({});
  const [rowOverrides, setRowOverrides] = useState<
    Record<number, { coreCategory?: CoreCategory; categorySlug?: string; skip?: boolean }>
  >({});

  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState('');
  const [result, setResult] = useState<{
    created: number;
    updated: number;
    skipped: number;
    error?: string;
    rowErrors?: Array<{ row: number; title?: string; message: string }>;
  } | null>(null);

  useEffect(() => {
    if (Array.isArray(propCategories) && propCategories.length > 0) return;
    let active = true;
    api
      .get('/categories')
      .then(res => {
        if (active && Array.isArray(res.data)) {
          setFetchedCategories(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [propCategories]);

  // Clean website subcategories (never expose catch-all "Other")
  const availableCategories = useMemo(() => {
    const raw = Array.isArray(propCategories) && propCategories.length > 0 ? propCategories : fetchedCategories;
    return raw.filter(
      c => !isDisallowedOtherLabel(c.slug) && !isDisallowedOtherLabel(c.name)
    );
  }, [propCategories, fetchedCategories]);

  const categoryBySlugOrName = useMemo(() => {
    const map = new Map<string, CategoryRecord>();
    for (const c of availableCategories) {
      if (c.slug) map.set(c.slug.toLowerCase(), c);
      if (c.name) map.set(c.name.toLowerCase(), c);
    }
    return map;
  }, [availableCategories]);

  const buildInitialMappings = (rows: CatalogueRowInput[]) => {
    const initial: Record<string, GroupMappingRule> = {};
    for (const row of rows) {
      const rawCat = String(row.categorySlug || '').trim();
      const key = rawCat.toLowerCase() || '__unassigned__';
      if (initial[key]) continue;

      const token = normalizeSlugToken(rawCat);
      const matched =
        (rawCat && categoryBySlugOrName.get(rawCat.toLowerCase())) ||
        (token && categoryBySlugOrName.get(token)) ||
        null;

      const resolved = resolveAutomationClassification({
        coreCategory: row.coreCategory,
        division: row.division,
        categoryCoreCategory: matched?.coreCategory,
      });

      const isOther = isDisallowedOtherLabel(rawCat) || isDisallowedOtherLabel(row.coreCategory);
      initial[key] = {
        coreCategory: resolved.coreCategory || 'Industrial Automation',
        categorySlug: isOther ? '' : (matched?.slug || rawCat),
        skip: isOther,
      };
    }
    return initial;
  };

  const detectedGroups = useMemo(() => {
    const counts = new Map<string, { rawLabel: string; count: number; isOther: boolean; isNonAuto: boolean }>();
    for (const row of parsedRows) {
      const raw = String(row.categorySlug || '').trim();
      const key = raw.toLowerCase() || '__unassigned__';
      const token = normalizeSlugToken(raw);
      const existing = counts.get(key);
      if (existing) {
        existing.count++;
      } else {
        counts.set(key, {
          rawLabel: raw || '(Unassigned Category)',
          count: 1,
          isOther: isDisallowedOtherLabel(raw) || isDisallowedOtherLabel(row.coreCategory),
          isNonAuto: NON_AUTOMATION_CATEGORY_SLUGS.has(token),
        });
      }
    }
    return Array.from(counts.entries()).map(([key, info]) => ({ key, ...info }));
  }, [parsedRows]);

  const preparedRows = useMemo<PreparedImportRow[]>(() => {
    return parsedRows.map((row, idx) => {
      const rawCat = String(row.categorySlug || '').trim();
      const groupKey = rawCat.toLowerCase() || '__unassigned__';
      const mapping = groupMappings[groupKey];
      const override = rowOverrides[idx];

      const effectiveCatSlug =
        (override?.categorySlug !== undefined
          ? override.categorySlug
          : mapping?.categorySlug !== undefined
            ? mapping.categorySlug
            : rawCat).trim();

      const catToken = normalizeSlugToken(effectiveCatSlug);
      const matchedCat =
        (effectiveCatSlug && categoryBySlugOrName.get(effectiveCatSlug.toLowerCase())) ||
        (catToken && categoryBySlugOrName.get(catToken)) ||
        null;

      const candidateCore =
        override?.coreCategory ||
        globalCoreOverride ||
        (mapping && !mapping.skip ? mapping.coreCategory : undefined) ||
        row.coreCategory;

      const classification = resolveAutomationClassification({
        coreCategory: candidateCore,
        division: override?.coreCategory || globalCoreOverride || mapping ? undefined : row.division,
        categoryCoreCategory: matchedCat?.coreCategory,
      });

      let skipReason: string | undefined;
      if (override?.skip) {
        skipReason = 'Manually skipped';
      } else if (mapping?.skip && !override?.categorySlug && !override?.coreCategory) {
        skipReason = 'Category removed / needs remap';
      } else if (isDisallowedOtherLabel(effectiveCatSlug) || isDisallowedOtherLabel(candidateCore)) {
        skipReason = 'Catch-all "Other" not permitted';
      } else if (excludeNonAutomation && NON_AUTOMATION_CATEGORY_SLUGS.has(catToken)) {
        skipReason = 'Non-automation category excluded';
      } else if (classification.error || !classification.coreCategory) {
        skipReason = classification.error || 'Invalid sector';
      } else if (!includedSectors.has(classification.coreCategory)) {
        skipReason = `Filtered out (${classification.coreCategory} unchecked)`;
      }

      const resolvedCore = classification.coreCategory;
      const finalRow: CatalogueRowInput = resolvedCore
        ? {
            ...row,
            categorySlug: effectiveCatSlug || undefined,
            coreCategory: resolvedCore,
            division: productDivisionFromCoreCategory(resolvedCore),
          }
        : row;

      return {
        sourceIndex: idx,
        rawCategoryKey: groupKey,
        row: finalRow,
        resolvedCore,
        resolvedCategorySlug: effectiveCatSlug,
        skipReason,
        willImport: !skipReason && Boolean(resolvedCore),
      };
    });
  }, [
    parsedRows,
    groupMappings,
    rowOverrides,
    globalCoreOverride,
    excludeNonAutomation,
    includedSectors,
    categoryBySlugOrName,
  ]);

  const readyRows = useMemo(() => preparedRows.filter(p => p.willImport), [preparedRows]);

  const sectorSummary = useMemo(() => {
    const counts: Record<CoreCategory, number> = {
      'Marine Automation': 0,
      'Industrial Automation': 0,
      'Marine & Industrial Automation': 0,
    };
    for (const item of readyRows) {
      if (item.resolvedCore) counts[item.resolvedCore]++;
    }
    return counts;
  }, [readyRows]);

  const downloadCsvFile = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplate = () => {
    downloadCsvFile(generateMasterCatalogueCsvTemplate(), 'tawwakal-master-product-catalogue-template.csv');
  };

  const handleExportCurrent = () => {
    if (!products || products.length === 0) return;
    downloadCsvFile(exportProductsToCsv(products), 'tawwakal-current-products-catalogue.csv');
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResult(null);
    setImportProgress('');
    setFileName(file.name);
    const text = await file.text();
    const parsed = parseMasterCatalogueCsv(text);
    setParsedRows(parsed.rows);
    setParseErrors(parsed.errors);
    setRowOverrides({});
    setGlobalCoreOverride('');
    setGroupMappings(buildInitialMappings(parsed.rows));
    e.target.value = '';
  };

  const toggleSector = (sector: CoreCategory) => {
    setIncludedSectors(prev => {
      const next = new Set(prev);
      if (next.has(sector)) {
        next.delete(sector);
      } else {
        next.add(sector);
      }
      return next;
    });
  };

  const updateGroupMapping = (groupKey: string, patch: Partial<GroupMappingRule>) => {
    setGroupMappings(prev => ({
      ...prev,
      [groupKey]: {
        ...(prev[groupKey] || {
          coreCategory: 'Industrial Automation',
          categorySlug: '',
          skip: false,
        }),
        ...patch,
      },
    }));
  };

  const handleResetCustomizations = () => {
    setIncludedSectors(new Set(CORE_CATEGORIES));
    setExcludeNonAutomation(true);
    setGlobalCoreOverride('');
    setRowOverrides({});
    setGroupMappings(buildInitialMappings(parsedRows));
  };

  const handleImport = async () => {
    const payloadRows = readyRows.map(item => item.row);
    if (payloadRows.length === 0) return;

    setIsImporting(true);
    setResult(null);

    const BATCH_SIZE = 250;
    let totalCreated = 0;
    let totalUpdated = 0;
    let totalSkipped = preparedRows.length - payloadRows.length;
    const allRowErrors: Array<{ row: number; title?: string; message: string }> = [];

    try {
      for (let start = 0; start < payloadRows.length; start += BATCH_SIZE) {
        const chunk = payloadRows.slice(start, start + BATCH_SIZE);
        setImportProgress(
          `Importing rows ${start + 1}–${Math.min(start + chunk.length, payloadRows.length)} of ${payloadRows.length}...`
        );
        const { data } = await api.post('/products/import', {
          rows: chunk,
          options: { excludeNonAutomation },
        });
        totalCreated += data.created || 0;
        totalUpdated += data.updated || 0;
        totalSkipped += data.skipped || 0;
        if (Array.isArray(data.rowErrors)) {
          allRowErrors.push(...data.rowErrors);
        }
      }

      setResult({
        created: totalCreated,
        updated: totalUpdated,
        skipped: totalSkipped,
        rowErrors: allRowErrors,
      });
      setParsedRows([]);
      setGroupMappings({});
      setRowOverrides({});
      setFileName('');
      onImported();
    } catch (err: any) {
      setResult({
        created: totalCreated,
        updated: totalUpdated,
        skipped: payloadRows.length,
        error: err?.response?.data?.error || 'Import failed',
      });
    } finally {
      setIsImporting(false);
      setImportProgress('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="px-4 py-2.5 bg-white border border-border hover:border-accent text-primary text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-accent" />
          Download CSV Template
        </button>

        {products.length > 0 && (
          <button
            type="button"
            onClick={handleExportCurrent}
            className="px-4 py-2.5 bg-white border border-border hover:border-accent text-primary text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            Export Current ({products.length})
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="px-4 py-2.5 bg-accent/10 border border-accent/30 hover:bg-accent hover:text-white text-primary text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          {isOpen ? 'Close Bulk CSV Import' : 'Bulk Import CSV'}
        </button>
      </div>

      {isOpen && (
        <div className="bg-white border border-border p-6 space-y-5 shadow-sm">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-primary">
                Master Product Catalogue — Bulk CSV Import &amp; Category Customizer
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Only <strong>Marine Automation</strong>, <strong>Industrial Automation</strong>, and{' '}
                <strong>Marine &amp; Industrial Automation</strong> (fits both) are accepted. Catch-all
                &ldquo;Other&rdquo; categories are blocked automatically or can be remapped below before import.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-muted-foreground hover:text-primary"
              aria-label="Close import panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="px-5 py-3 border-2 border-dashed border-border hover:border-accent bg-muted/10 cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-primary">
              <Upload className="w-4 h-4 text-accent" />
              <span>{fileName ? `Selected: ${fileName}` : 'Choose CSV File'}</span>
              <input type="file" accept=".csv,text/csv" onChange={handleFileSelect} className="hidden" />
            </label>

            {parsedRows.length > 0 && (
              <button
                type="button"
                onClick={handleImport}
                disabled={isImporting || readyRows.length === 0}
                className="px-6 py-3 bg-primary hover:bg-accent text-white text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 disabled:opacity-50"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {importProgress || `Importing ${readyRows.length} rows...`}
                  </>
                ) : (
                  <>Import {readyRows.length} Approved Row(s)</>
                )}
              </button>
            )}
          </div>

          {parseErrors.length > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                {parseErrors.length} parse warning(s):
              </div>
              {parseErrors.slice(0, 5).map((err, i) => (
                <div key={i}>
                  Line {err.line}: {err.message}
                </div>
              ))}
            </div>
          )}

          {parsedRows.length > 0 && (
            <>
              {/* Category Customization & Strict Automation Filter Toolbar */}
              <div className="bg-muted/15 border border-border p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                    <SlidersHorizontal className="w-4 h-4 text-accent" />
                    <span>Customize &amp; Filter Categories Before Import</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetCustomizations}
                    className="text-[11px] font-bold uppercase tracking-wider text-accent hover:underline"
                  >
                    Reset Customizations
                  </button>
                </div>

                {/* 3 Core Sector Toggles + Non-Automation Guard */}
                <div className="flex flex-wrap items-center gap-2">
                  {CORE_CATEGORIES.map(sector => {
                    const active = includedSectors.has(sector);
                    return (
                      <button
                        key={sector}
                        type="button"
                        onClick={() => toggleSector(sector)}
                        className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border rounded-full transition-colors ${
                          active
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-muted-foreground border-border hover:border-accent'
                        }`}
                      >
                        {active ? '✓ ' : ''}
                        {sector} ({sectorSummary[sector]})
                      </button>
                    );
                  })}

                  <label className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={excludeNonAutomation}
                      onChange={e => setExcludeNonAutomation(e.target.checked)}
                      className="accent-accent w-3.5 h-3.5"
                    />
                    <span>Exclude mechanical/non-automation categories</span>
                  </label>
                </div>

                {/* Global Override + Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center pt-2 border-t border-border/60">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-primary shrink-0">
                      Set Core Category For All Rows:
                    </label>
                    <select
                      value={globalCoreOverride}
                      onChange={e =>
                        setGlobalCoreOverride((normalizeCoreCategory(e.target.value) || '') as '' | CoreCategory)
                      }
                      className="w-full px-3 py-1.5 bg-white border border-border text-xs font-bold"
                    >
                      <option value="">Use Per-Category / CSV Core Category</option>
                      {CORE_CATEGORIES.map(cc => (
                        <option key={cc} value={cc}>
                          {cc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-xs text-right font-semibold text-primary">
                    Ready: <span className="text-green-700">{readyRows.length}</span> · Excluded/Skipped:{' '}
                    <span className="text-amber-700">{preparedRows.length - readyRows.length}</span>
                  </div>
                </div>

                {/* Per-CSV Category Remapper */}
                {detectedGroups.length > 0 && (
                  <div className="border border-border bg-white overflow-x-auto max-h-56">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/30 text-[10px] uppercase font-bold text-primary">
                        <tr>
                          <th className="p-2">CSV Category ({detectedGroups.length})</th>
                          <th className="p-2">Rows</th>
                          <th className="p-2">Target Core Sector</th>
                          <th className="p-2">Map to Website Subcategory</th>
                          <th className="p-2 text-center">Skip Group</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {detectedGroups.map(group => {
                          const rule = groupMappings[group.key] || {
                            coreCategory: 'Industrial Automation',
                            categorySlug: '',
                            skip: false,
                          };
                          const filteredTargetCats = availableCategories.filter(
                            c =>
                              !globalCoreOverride
                                ? c.coreCategory === rule.coreCategory ||
                                  c.coreCategory === 'Marine & Industrial Automation' ||
                                  rule.coreCategory === 'Marine & Industrial Automation'
                                : true
                          );

                          return (
                            <tr key={group.key} className={rule.skip ? 'bg-amber-50/40' : ''}>
                              <td className="p-2 font-mono text-[11px]">
                                <span>{group.rawLabel}</span>
                                {group.isOther && (
                                  <span className="ml-2 px-1.5 py-0.5 text-[9px] font-sans font-bold uppercase bg-red-50 text-red-700 border border-red-200 rounded">
                                    Other Blocked
                                  </span>
                                )}
                                {group.isNonAuto && (
                                  <span className="ml-2 px-1.5 py-0.5 text-[9px] font-sans font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200 rounded">
                                    Legacy Non-Auto
                                  </span>
                                )}
                              </td>
                              <td className="p-2 font-bold">{group.count}</td>
                              <td className="p-2">
                                <select
                                  value={rule.coreCategory}
                                  disabled={rule.skip}
                                  onChange={e =>
                                    updateGroupMapping(group.key, {
                                      coreCategory:
                                        normalizeCoreCategory(e.target.value) || 'Industrial Automation',
                                    })
                                  }
                                  className="px-2 py-1 border border-border bg-white text-[11px] font-bold disabled:opacity-50"
                                >
                                  {CORE_CATEGORIES.map(cc => (
                                    <option key={cc} value={cc}>
                                      {cc}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-2">
                                <select
                                  value={rule.categorySlug}
                                  disabled={rule.skip}
                                  onChange={e => {
                                    const nextSlug = e.target.value;
                                    const matched = availableCategories.find(
                                      c => c.slug === nextSlug || c.name === nextSlug
                                    );
                                    updateGroupMapping(group.key, {
                                      categorySlug: nextSlug,
                                      ...(matched?.coreCategory && normalizeCoreCategory(matched.coreCategory)
                                        ? { coreCategory: normalizeCoreCategory(matched.coreCategory)! }
                                        : {}),
                                    });
                                  }}
                                  className="w-full px-2 py-1 border border-border bg-white text-[11px] disabled:opacity-50"
                                >
                                  <option value="">Keep Original ({group.rawLabel})</option>
                                  {filteredTargetCats.map(cat => (
                                    <option key={cat._id} value={cat.slug || cat.name}>
                                      {cat.name} [{cat.coreCategory}]
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={rule.skip}
                                  onChange={e => updateGroupMapping(group.key, { skip: e.target.checked })}
                                  className="accent-red-600 w-3.5 h-3.5"
                                  title="Skip all rows in this category"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Row Preview Table with Per-Row Override */}
              <div className="border border-border overflow-x-auto max-h-72">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/30 text-[10px] uppercase font-bold text-primary">
                    <tr>
                      <th className="p-2.5 text-center">Import</th>
                      <th className="p-2.5">Title</th>
                      <th className="p-2.5">Part #</th>
                      <th className="p-2.5">Core Category</th>
                      <th className="p-2.5">Subcategory</th>
                      <th className="p-2.5">Specs</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {preparedRows.slice(0, 15).map(item => {
                      const override = rowOverrides[item.sourceIndex];
                      return (
                        <tr
                          key={item.sourceIndex}
                          className={!item.willImport ? 'bg-amber-50/40 text-muted-foreground' : ''}
                        >
                          <td className="p-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={item.willImport}
                              onChange={e =>
                                setRowOverrides(prev => ({
                                  ...prev,
                                  [item.sourceIndex]: {
                                    ...(prev[item.sourceIndex] || {}),
                                    skip: !e.target.checked,
                                  },
                                }))
                              }
                              className="accent-accent w-3.5 h-3.5"
                            />
                          </td>
                          <td className="p-2.5 font-medium">
                            <div>{item.row.title}</div>
                            {item.skipReason && (
                              <div className="text-[10px] text-amber-700 inline-flex items-center gap-1 mt-0.5">
                                <Ban className="w-3 h-3" />
                                {item.skipReason}
                              </div>
                            )}
                          </td>
                          <td className="p-2.5 font-mono text-[11px]">{item.row.partNumber || '—'}</td>
                          <td className="p-2.5">
                            <select
                              value={override?.coreCategory || item.resolvedCore || 'Industrial Automation'}
                              onChange={e => {
                                const nextCore =
                                  normalizeCoreCategory(e.target.value) || 'Industrial Automation';
                                setRowOverrides(prev => ({
                                  ...prev,
                                  [item.sourceIndex]: {
                                    ...(prev[item.sourceIndex] || {}),
                                    coreCategory: nextCore,
                                    skip: false,
                                  },
                                }));
                              }}
                              className="px-2 py-1 border border-border bg-white text-[11px] font-bold"
                            >
                              {CORE_CATEGORIES.map(cc => (
                                <option key={cc} value={cc}>
                                  {cc}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2.5">
                            <select
                              value={override?.categorySlug ?? item.resolvedCategorySlug}
                              onChange={e =>
                                setRowOverrides(prev => ({
                                  ...prev,
                                  [item.sourceIndex]: {
                                    ...(prev[item.sourceIndex] || {}),
                                    categorySlug: e.target.value,
                                    skip: false,
                                  },
                                }))
                              }
                              className="px-2 py-1 border border-border bg-white text-[11px] max-w-[180px]"
                            >
                              {(!item.resolvedCategorySlug ||
                                !availableCategories.some(
                                  c => c.slug === item.resolvedCategorySlug || c.name === item.resolvedCategorySlug
                                )) && (
                                <option value={item.resolvedCategorySlug}>
                                  {item.resolvedCategorySlug ? `CSV: ${item.resolvedCategorySlug}` : 'Unassigned'}
                                </option>
                              )}
                              {availableCategories.map(cat => (
                                <option key={cat._id} value={cat.slug || cat.name}>
                                  {cat.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2.5 text-[11px]">
                            {item.row.specifications ? Object.keys(item.row.specifications).length : 0}
                          </td>
                          <td className="p-2.5 uppercase font-bold text-[10px]">{item.row.status}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {preparedRows.length > 15 && (
                  <div className="p-2 text-[11px] text-muted-foreground bg-muted/10">
                    Showing first 15 of {preparedRows.length} parsed rows (category mapping above applies to all{' '}
                    {preparedRows.length} rows).
                  </div>
                )}
              </div>
            </>
          )}

          {result && (
            <div
              className={`p-3 text-xs font-semibold flex flex-col gap-1 border ${
                result.error
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-green-50 border-green-200 text-green-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {result.error ? (
                  <span>{result.error}</span>
                ) : (
                  <span>
                    Import complete: {result.created} created, {result.updated} updated, {result.skipped}{' '}
                    skipped.
                  </span>
                )}
              </div>
              {result.rowErrors && result.rowErrors.length > 0 && (
                <div className="pl-6 text-[11px] font-normal text-amber-800 space-y-0.5">
                  {result.rowErrors.slice(0, 5).map((e, i) => (
                    <div key={i}>
                      Row {e.row} ({e.title || 'Untitled'}): {e.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
