'use client';

import { useState } from 'react';
import { DEFAULT_PRODUCT_WARRANTY, evaluateProductSeoReadiness } from '@/lib/seo/product-seo';
import { normalizeSlugPartToken } from '@/lib/seo/validate';

type Props = { facts: any; value: any; setValue: (updater: (prev: any) => any) => void; productId?: string; hasPhoto?: boolean };

export async function requestProductSeoDraft({
  facts,
  productId,
  targetField,
  targetKeyword = '',
  competitorUrls = [],
}: {
  facts: any;
  productId?: string;
  targetField?: string;
  targetKeyword?: string;
  competitorUrls?: string[];
}) {
  const specs = Object.entries(facts.specifications || {}).map(([label, val]) => ({ label, value: String(val ?? '') }));
  const response = await fetch('/api/admin/generate-seo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId,
      targetField: targetField || '',
      name: facts.title,
      brand: facts.brandName,
      partNumber: facts.partNumber,
      modelSeries: facts.modelNumber,
      category: facts.categoryName,
      sector: facts.division,
      condition: facts.condition,
      specs,
      price: facts.price ?? null,
      warranty: String(facts.warranty || '').trim() || DEFAULT_PRODUCT_WARRANTY,
      testMethod: facts.testingStatus || null,
      stockQty: facts.stockQuantity ?? null,
      datasheetUrl: facts.datasheetUrl || null,
      targetKeyword,
      competitorUrls,
      currentSeo: {
        metaTitle: facts.metaTitle,
        metaDescription: facts.metaDescription,
        slug: facts.slug,
        description: facts.description,
        summary: facts.summary,
        keywords: facts.secondaryKeywords,
      },
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'SEO generation failed.');
  return data;
}

export function SeoGeneratorSection({ facts, value, setValue, productId, hasPhoto }: Props) {
  const [loadingField, setLoadingField] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [targetKeyword, setTargetKeyword] = useState('');
  const [competitorUrlsText, setCompetitorUrlsText] = useState('');
  const [competitorAnalysis, setCompetitorAnalysis] = useState('');
  const [recommendedUpdates, setRecommendedUpdates] = useState<Array<{field: string; reason: string}>>([]);

  const loading = loadingField !== null;
  const isSlugLocked = Boolean(productId);
  const hasTitle = Boolean(String(facts.title || '').trim());
  const hasPartNumber = Boolean(String(facts.partNumber || '').trim());
  const canGenerateAll = hasTitle && hasPartNumber;
  const canGenerateField = (field?: string) => (field === 'description' ? hasTitle : canGenerateAll);

  const generate = async (field?: string) => {
    if (field === 'slug' && isSlugLocked) return;
    setLoadingField(field || 'all'); setError(''); setErrors([]); setMissing([]);
    try {
      const data = await requestProductSeoDraft({
        facts,
        productId,
        targetField: field,
        targetKeyword,
        competitorUrls: competitorUrlsText.split(/\s+/).map(x => x.trim()).filter(Boolean).slice(0, 3),
      });
      setErrors(data.errors || []); setMissing(data.missing_info || []);
      const seo = data.seo;
      setCompetitorAnalysis(seo.competitorAnalysis || ''); setRecommendedUpdates(seo.recommendedUpdates || []);
      const all: Record<string, any> = { focusKeyword: seo.focusKeyword, secondaryKeywords: seo.secondaryKeywords, altPartNumbers: seo.alternatePartNumbers, metaTitle: seo.metaTitle, metaDescription: seo.metaDescription, slug: seo.slug, summary: seo.summary, description: seo.description, faq: seo.faq, imageAlts: seo.imageAlts, seoGeneratedAt: data.generatedAt, seoPromptVersion: data.promptVersion };
      setValue((prev) => {
        if (field) {
          return { ...prev, [field]: all[field], seoGeneratedAt: data.generatedAt, seoPromptVersion: data.promptVersion };
        }
        const preservedSlug = isSlugLocked && String(prev?.slug || '').trim() ? prev.slug : seo.slug;
        return { ...prev, ...all, slug: preservedSlug, seoApproved: false };
      });
    } catch (e: any) { setError(e.message || 'SEO generation failed.'); }
    finally { setLoadingField(null); }
  };
  const change = (name: string, next: any) => setValue((prev) => ({ ...prev, [name]: next }));
  const slugValue = String(value.slug || '');
  const pnToken = normalizeSlugPartToken(facts.partNumber);
  const slugFormatValid = Boolean(slugValue) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugValue);
  const slugHasPart = Boolean(pnToken) && slugValue.toLowerCase().includes(pnToken);
  const metaDescLen = String(value.metaDescription || '').length;
  const metaTitleLen = String(value.metaTitle || '').length;
  const readiness = evaluateProductSeoReadiness({
    ...value,
    ...(hasPhoto ? { image: value?.image || 'https://placeholder.local/uploaded.jpg' } : {}),
  });
  const scoreChecks = [
    { label: 'Meta title (40–62 chars)', pass: metaTitleLen >= 40 && metaTitleLen <= 62 },
    { label: 'Meta description (130–160 chars)', pass: metaDescLen >= 130 && metaDescLen <= 160 },
    { label: 'Focus keyword', pass: Boolean(String(value.focusKeyword || '').trim()) },
    { label: 'Slug format (a-z, 0-9, hyphens)', pass: slugFormatValid },
    { label: 'Part number in slug', pass: slugHasPart },
    { label: 'Product description', pass: Boolean(String(value.description || '').trim()) },
    { label: 'Secondary keywords (4–6)', pass: Array.isArray(value.secondaryKeywords) && value.secondaryKeywords.length >= 4 && value.secondaryKeywords.length <= 6 },
    { label: 'Summary and FAQ', pass: Boolean(String(value.summary || '').trim()) && Array.isArray(value.faq) && value.faq.length > 0 },
    { label: 'Image alt text', pass: Array.isArray(value.imageAlts) && value.imageAlts.length > 0 },
    { label: 'Approved', pass: Boolean(value.seoApproved) },
  ];
  const score = Math.round(scoreChecks.filter((item) => item.pass).length * 100 / scoreChecks.length);

  const primaryFieldButtons: Record<string, string> = {
    slug: 'Generate Slug',
    metaTitle: 'Generate Meta Title',
    metaDescription: 'Generate Meta Description',
  };

  const renderField = (name: string, label: string, multiline = false) => {
    const isLockedSlugField = name === 'slug';
    const primaryLabel = isLockedSlugField ? undefined : primaryFieldButtons[name];
    const isBusy = loadingField === name || loadingField === 'all';
    const disabled = loading || !canGenerateField(name);
    return (
      <div className="space-y-1.5" key={name}>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`seo-${name}`} className="text-[10px] font-bold uppercase tracking-widest">{label}</label>
          {isLockedSlugField ? (
            <span className="border border-slate-300 bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
              {isSlugLocked ? 'URL Locked' : 'Auto-Generated'}
            </span>
          ) : primaryLabel ? (
            <button type="button" onClick={() => generate(name)} disabled={disabled} className="border border-[#008C95] px-2.5 py-1 text-[10px] font-bold uppercase text-[#008C95] disabled:opacity-40">
              {isBusy ? 'Generating…' : primaryLabel}
            </button>
          ) : (
            <button type="button" className="text-[10px] underline disabled:opacity-40" onClick={() => generate(name)} disabled={disabled}>
              {isBusy ? 'Generating…' : 'Regenerate this field'}
            </button>
          )}
        </div>
        {multiline ? (
          <textarea
            id={`seo-${name}`}
            className="w-full border p-3 text-xs min-h-20"
            value={name === 'faq' ? (value.faq || []).map((x: any) => `${x.question}\n${x.answer}`).join('\n\n') : Array.isArray(value[name]) ? value[name].join(', ') : value[name] || ''}
            onChange={e => change(name, name === 'faq' ? e.target.value.split(/\n\s*\n/).map((block: string) => { const [question, ...answer] = block.split('\n'); return { question: question || '', answer: answer.join('\n') }; }).filter((x: any) => x.question && x.answer) : ['secondaryKeywords', 'altPartNumbers', 'imageAlts'].includes(name) ? e.target.value.split(',').map((x: string) => x.trim()).filter(Boolean) : e.target.value)}
          />
        ) : (
          <input
            id={`seo-${name}`}
            readOnly={isLockedSlugField}
            disabled={isLockedSlugField}
            className={`w-full border p-3 text-xs ${isLockedSlugField ? 'cursor-not-allowed bg-slate-100 font-mono text-slate-600' : ''}`}
            value={Array.isArray(value[name]) ? value[name].join(', ') : value[name] || ''}
            onChange={e => {
              if (isLockedSlugField) return;
              change(name, name === 'secondaryKeywords' ? e.target.value.split(',').map((x: string) => x.trim()).filter(Boolean) : e.target.value);
            }}
          />
        )}
        {name === 'slug' && (
          <p className={`text-[10px] ${!slugValue ? 'text-slate-500' : slugFormatValid && (!pnToken || slugHasPart) ? 'text-green-700' : 'text-amber-700'}`}>
            {isSlugLocked
              ? 'URL slug is locked in Admin to prevent accidental 404 errors.'
              : !slugValue
                ? 'Auto-generated from product title & part number on save (not editable).'
                : !slugFormatValid
                  ? 'Slug must use lowercase letters, numbers, and hyphens only.'
                  : pnToken && !slugHasPart
                    ? `Slug must include the part number (${pnToken}).`
                    : 'Auto-generated canonical URL ready.'}
          </p>
        )}
        {name === 'metaTitle' && (
          <p className={`text-[10px] ${metaTitleLen >= 40 && metaTitleLen <= 62 ? 'text-green-700' : 'text-slate-500'}`}>
            {metaTitleLen} / 62 chars (must be 40–62)
          </p>
        )}
        {name === 'metaDescription' && (
          <p className={`text-[10px] ${metaDescLen >= 130 && metaDescLen <= 160 ? 'text-green-700' : metaDescLen > 0 ? 'text-amber-700' : 'text-slate-500'}`}>
            {metaDescLen} / 160 chars (must be 130–160)
          </p>
        )}
      </div>
    );
  };

  return <section className="space-y-4 border border-slate-200 bg-white p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold uppercase tracking-wider">AI SEO &amp; Meta</h2><p className="mt-1 text-xs text-slate-500">Draft, review, edit, then approve for public pages.</p></div><div className="flex flex-wrap items-center gap-2"><span className={`border px-2.5 py-2 text-xs font-bold ${readiness.score === readiness.maxScore ? 'border-green-300 bg-green-50 text-green-800' : 'border-amber-300 bg-amber-50 text-amber-800'}`}>Site Readiness {readiness.score}/{readiness.maxScore}</span><span className={`border px-2.5 py-2 text-xs font-bold ${score >= 85 ? 'border-green-300 bg-green-50 text-green-800' : score >= 50 ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-red-300 bg-red-50 text-red-800'}`}>Draft Quality {score}%</span><button type="button" disabled={loading || !canGenerateAll} onClick={() => generate()} className="bg-[#008C95] px-4 py-2 text-xs font-bold uppercase text-white disabled:opacity-50">{loadingField === 'all' ? 'Generating…' : 'Generate SEO'}</button></div></div>
    {!canGenerateAll && <p className="text-[11px] text-amber-700">To enable AI SEO &amp; slug generation, fill in Product Name and Manufacturer Part #.</p>}
    {error && <p className="text-sm text-red-700">{error}</p>}{errors.map(x => <p key={x} className="text-sm text-red-700">{x}</p>)}
    {missing.length > 0 && <div className="text-xs"><strong>Missing information to add manually</strong>{missing.map(x => <label key={x} className="ml-3 inline-flex gap-1"><input type="checkbox" />{x}</label>)}</div>}
    <details className="border border-slate-200 p-4"><summary className="cursor-pointer text-xs font-bold uppercase tracking-wider">Optional competitor research</summary><div className="mt-3 grid gap-3"><label className="space-y-1 text-xs">Target keyword<input className="w-full border p-3" value={targetKeyword} onChange={e => setTargetKeyword(e.target.value)} placeholder="e.g. TM251MESE price India" /></label><label className="space-y-1 text-xs">Up to 3 competitor product page URLs, one per line<textarea className="w-full border p-3" value={competitorUrlsText} onChange={e => setCompetitorUrlsText(e.target.value)} placeholder="https://competitor.example/product" /></label><p className="text-[10px] text-slate-500">Research informs buyer topics and page gaps. It does not supply product facts, and competitor copy is never reused.</p></div></details>
    <div className="grid gap-3 md:grid-cols-2">{renderField('focusKeyword','Focus keyword')}{renderField('secondaryKeywords','Secondary keywords (comma separated)')}{renderField('altPartNumbers','Alternate part numbers')}{renderField('slug','Slug')}</div>
    <div className="space-y-2"><div className="flex items-center justify-between"><strong className="text-xs uppercase tracking-wider">Product Description Draft</strong><button type="button" disabled={loading || !canGenerateField('description')} onClick={() => generate('description')} className="border border-[#008C95] px-3 py-2 text-[10px] font-bold uppercase text-[#008C95] disabled:opacity-50">{loadingField === 'description' || loadingField === 'all' ? 'Generating…' : 'Generate Description'}</button></div><textarea className="w-full border p-3 text-xs min-h-32" placeholder="Generate from the verified name and specifications, then review and edit before saving." value={value.description || ''} onChange={e => change('description', e.target.value)} /><p className="text-[10px] text-slate-500">Uses the product name, condition, and manually entered specs. Review every claim before saving.</p></div>
    {renderField('metaTitle','Meta title')}{renderField('metaDescription','Meta description',true)}{renderField('summary','Summary',true)}{renderField('faq','FAQ (one question and answer per block)',true)}{renderField('imageAlts','Image alt text (comma separated)',true)}
    <label className="flex gap-2 text-xs font-bold"><input type="checkbox" checked={Boolean(value.seoApproved)} onChange={e => change('seoApproved',e.target.checked)} /> Approved for public pages</label>
    {value.seoGeneratedAt && <p className="text-[10px] text-slate-500">Generated {value.seoGeneratedAt} · Prompt {value.seoPromptVersion || 'v2'}</p>}
    {competitorAnalysis && <div className="border border-sky-200 bg-sky-50 p-4"><h3 className="text-xs font-bold uppercase">Competitor comparison</h3><p className="mt-2 whitespace-pre-wrap text-xs">{competitorAnalysis}</p>{recommendedUpdates.length > 0 && <ul className="mt-3 list-disc pl-5 text-xs">{recommendedUpdates.map((x,i) => <li key={`${x.field}-${i}`}><b>{x.field}:</b> {x.reason}</li>)}</ul>}</div>}
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px]">{scoreChecks.map((item) => <span key={item.label} className={item.pass ? 'text-green-700' : 'text-slate-500'}>{item.pass ? '✓' : '○'} {item.label}</span>)}</div>
    <div className="border bg-slate-50 p-3"><div className="font-medium text-blue-800">{value.metaTitle || 'Search title preview'}</div><div className="text-xs text-green-800">https://tawwakalautomation.com/product/{value.slug || 'product-slug'}</div><p className="text-xs text-slate-600">{value.metaDescription || 'Search description preview'}</p></div>
  </section>;
}
