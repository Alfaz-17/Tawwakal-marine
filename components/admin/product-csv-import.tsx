"use client"

import React, { useState } from 'react';
import { Download, Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react';
import api from '@/lib/api';
import {
  CatalogueRowInput,
  exportProductsToCsv,
  generateMasterCatalogueCsvTemplate,
  parseMasterCatalogueCsv,
} from '@/lib/catalog/csv';

interface ProductCsvImportProps {
  products?: any[];
  onImported: () => void;
}

export function ProductCsvImport({ products = [], onImported }: ProductCsvImportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parsedRows, setParsedRows] = useState<CatalogueRowInput[]>([]);
  const [parseErrors, setParseErrors] = useState<Array<{ line: number; message: string }>>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState<{
    created: number;
    updated: number;
    skipped: number;
    error?: string;
  } | null>(null);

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
    setFileName(file.name);
    const text = await file.text();
    const parsed = parseMasterCatalogueCsv(text);
    setParsedRows(parsed.rows);
    setParseErrors(parsed.errors);
    e.target.value = '';
  };

  const handleImport = async () => {
    if (parsedRows.length === 0) return;
    setIsImporting(true);
    setResult(null);

    try {
      const { data } = await api.post('/products/import', { rows: parsedRows });
      setResult({
        created: data.created || 0,
        updated: data.updated || 0,
        skipped: data.skipped || 0,
      });
      setParsedRows([]);
      setFileName('');
      onImported();
    } catch (err: any) {
      setResult({
        created: 0,
        updated: 0,
        skipped: parsedRows.length,
        error: err?.response?.data?.error || 'Import failed',
      });
    } finally {
      setIsImporting(false);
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
        <div className="bg-white border border-border p-6 space-y-4 shadow-sm">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-primary">
                Master Product Catalogue — Bulk CSV Import
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Rows without an explicit valid status default to <strong>research-candidate</strong> (hidden from public pages and sitemaps until verified &amp; published).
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
                disabled={isImporting}
                className="px-6 py-3 bg-primary hover:bg-accent text-white text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 disabled:opacity-50"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Importing {parsedRows.length} rows...
                  </>
                ) : (
                  <>Import {parsedRows.length} Product Row(s)</>
                )}
              </button>
            )}
          </div>

          {parseErrors.length > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                {parseErrors.length} row warning(s):
              </div>
              {parseErrors.slice(0, 5).map((err, i) => (
                <div key={i}>Line {err.line}: {err.message}</div>
              ))}
            </div>
          )}

          {parsedRows.length > 0 && (
            <div className="border border-border overflow-x-auto max-h-56">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/30 text-[10px] uppercase font-bold text-primary">
                  <tr>
                    <th className="p-2.5">Title</th>
                    <th className="p-2.5">Part #</th>
                    <th className="p-2.5">Slug</th>
                    <th className="p-2.5">Availability</th>
                    <th className="p-2.5">SEO Meta</th>
                    <th className="p-2.5">Specs</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {parsedRows.slice(0, 10).map((row, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5 font-medium">{row.title}</td>
                      <td className="p-2.5 font-mono">{row.partNumber || '—'}</td>
                      <td className="p-2.5 font-mono text-[11px]">{row.slug || 'auto'}</td>
                      <td className="p-2.5 uppercase text-[10px]">{row.availability || 'on-demand'}</td>
                      <td className="p-2.5 text-[11px]">{row.metaTitle || row.metaDescription ? '✓' : '—'}</td>
                      <td className="p-2.5 text-[11px]">{row.specifications ? Object.keys(row.specifications).length : 0}</td>
                      <td className="p-2.5 uppercase font-bold text-[10px]">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsedRows.length > 10 && (
                <div className="p-2 text-[11px] text-muted-foreground bg-muted/10">
                  Showing first 10 of {parsedRows.length} parsed rows.
                </div>
              )}
            </div>
          )}

          {result && (
            <div
              className={`p-3 text-xs font-semibold flex items-center gap-2 border ${
                result.error
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-green-50 border-green-200 text-green-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {result.error ? (
                <span>{result.error}</span>
              ) : (
                <span>
                  Import complete: {result.created} created, {result.updated} updated, {result.skipped} skipped.
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
