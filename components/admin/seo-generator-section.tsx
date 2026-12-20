'use client';

import { useState } from 'react';

type Props = { facts: any; value: any; setValue: (updater: (prev: any) => any) => void; productId?: string };

export function SeoGeneratorSection({ facts, value, setValue, productId }: Props) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [targetKeyword, setTargetKeyword] = useState('');
  const [competitorUrlsText, setCompetitorUrlsText] = useState('');
  const [competitorAnalysis, setCompetitorAnalysis] = useState('');
  const [recommendedUpdates, setRecommendedUpdates] = useState<Array<{field: string; reason: string}>>([]);

  const generate = async (field?: string) => {
    setLoading(true); setError(''); setErrors([]); setMissing([]);
    try {
      const specs = Object.entries(facts.specifications || {}).map(([label, val]) => ({ label, value: String(val ?? '') }));
      const response = await fetch('/api/admin/generate-seo', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, name: facts.title, brand: facts.brandName, partNumber: facts.partNumber, modelSeries: facts.modelNumber, category: facts.categoryName, sector: facts.division, condition: facts.condition, specs, price: facts.price ?? null, warranty: facts.warranty || null, testMethod: facts.testingStatus || null, stockQty: facts.stockQuantity ?? null, datasheetUrl: facts.datasheetUrl || null, targetKeyword, competitorUrls: competitorUrlsText.split(/\s+/).map(x => x.trim()).filter(Boolean).slice(0, 3), currentSeo: { metaTitle: facts.metaTitle, metaDescription: facts.metaDescription, slug: facts.slug, description: facts.description, summary: facts.summary, keywords: facts.secondaryKeywords } }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'SEO generation failed.');
      setErrors(data.errors || []); setMissing(data.missing_info || []);
      const seo = data.seo;
      setCompetitorAnalysis(seo.competitorAnalysis || ''); setRecommendedUpdates(seo.recommendedUpdates || []);
      const all: Record<string, any> = { focusKeyword: seo.focusKeyword, secondaryKeywords: seo.secondaryKeywords, altPartNumbers: seo.alternatePartNumbers, metaTitle: seo.metaTitle, metaDescription: seo.metaDescription, slug: seo.slug, summary: seo.summary, description: seo.description, faq: seo.faq, imageAlts: seo.imageAlts, seoGeneratedAt: data.generatedAt, seoPromptVersion: data.promptVersion };
      setValue((prev) => field ? { ...prev, [field]: all[field] } : prev.seoApproved ? prev : { ...prev, ...all, seoApproved: false });
    } catch (e: any) { setError(e.message || 'SEO generation failed.'); }
    finally { setLoading(false); }
  };
  const change = (name: string, next: any) => setValue((prev) => ({ ...prev, [name]: next }));
  const scoreChecks = [
    { label: 'Title length', pass: String(value.metaTitle || '').length >= 40 && String(value.metaTitle || '').length <= 62 },
    { label: 'Description length', pass: String(value.metaDescription || '').length >= 130 && String(value.metaDescription || '').length <= 160 },
    { label: 'Focus keyword', pass: Boolean(String(value.focusKeyword || '').trim()) },
    { label: 'Part number in slug', pass: Boolean(facts.partNumber && String(value.slug || '').toLowerCase().includes(String(facts.partNumber).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))) },
    { label: 'Secondary keywords', pass: Array.isArray(value.secondaryKeywords) && value.secondaryKeywords.length >= 4 && value.secondaryKeywords.length <= 6 },
    { label: 'Summary and FAQ', pass: Boolean(String(value.summary || '').trim()) && Array.isArray(value.faq) && value.faq.length > 0 },
    { label: 'Image alt text', pass: Array.isArray(value.imageAlts) && value.imageAlts.length > 0 },
    { label: 'Approved', pass: Boolean(value.seoApproved) },
  ];
  const score = Math.round(scoreChecks.filter((item) => item.pass).length * 100 / scoreChecks.length);
  const field = (name: string, label: string, multiline = false) => <label className="block space-y-1" key={name}><span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>{multiline ? <textarea className="w-full border p-3 text-xs min-h-20" value={name === 'faq' ? (value.faq || []).map((x: any) => `${x.question}\n${x.answer}`).join('\n\n') : Array.isArray(value[name]) ? value[name].join(', ') : value[name] || ''} onChange={e => change(name, name === 'faq' ? e.target.value.split(/\n\s*\n/).map((block: string) => { const [question, ...answer] = block.split('\n'); return { question: question || '', answer: answer.join('\n') }; }).filter((x: any) => x.question && x.answer) : ['secondaryKeywords','altPartNumbers','imageAlts'].includes(name) ? e.target.value.split(',').map((x: string) => x.trim()).filter(Boolean) : e.target.value)} /> : <input className="w-full border p-3 text-xs" value={Array.isArray(value[name]) ? value[name].join(', ') : value[name] || ''} onChange={e => change(name, name === 'secondaryKeywords' ? e.target.value.split(',').map((x: string) => x.trim()).filter(Boolean) : e.target.value)} />}{['metaTitle','metaDescription'].includes(name) && <span className="text-[10px] text-slate-500">{String(value[name] || '').length} characters</span>}<button type="button" className="text-[10px] underline" onClick={() => generate(name)} disabled={loading}>Regenerate this field</button></label>;
  return <section className="space-y-4 border border-slate-200 bg-white p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold uppercase tracking-wider">AI SEO Generator</h2><p className="mt-1 text-xs text-slate-500">Draft, review, edit, then approve for public pages.</p></div><div className="flex items-center gap-3"><span className={`border px-3 py-2 text-xs font-bold ${score >= 85 ? 'border-green-300 bg-green-50 text-green-800' : score >= 50 ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-red-300 bg-red-50 text-red-800'}`}>SEO Score {score}%</span><button type="button" disabled={loading || !facts.title || !facts.partNumber || !facts.brandName || !facts.categoryName || !facts.condition} onClick={() => generate()} className="bg-[#008C95] px-4 py-2 text-xs font-bold uppercase text-white disabled:opacity-50">{loading ? 'Generating…' : 'Generate SEO'}</button></div></div>
    {error && <p className="text-sm text-red-700">{error}</p>}{errors.map(x => <p key={x} className="text-sm text-red-700">{x}</p>)}
    {missing.length > 0 && <div className="text-xs"><strong>Missing information to add manually</strong>{missing.map(x => <label key={x} className="ml-3 inline-flex gap-1"><input type="checkbox" />{x}</label>)}</div>}
    <details className="border border-slate-200 p-4"><summary className="cursor-pointer text-xs font-bold uppercase tracking-wider">Optional competitor research</summary><div className="mt-3 grid gap-3"><label className="space-y-1 text-xs">Target keyword<input className="w-full border p-3" value={targetKeyword} onChange={e => setTargetKeyword(e.target.value)} placeholder="e.g. TM251MESE price India" /></label><label className="space-y-1 text-xs">Up to 3 competitor product page URLs, one per line<textarea className="w-full border p-3" value={competitorUrlsText} onChange={e => setCompetitorUrlsText(e.target.value)} placeholder="https://competitor.example/product" /></label><p className="text-[10px] text-slate-500">Research informs buyer topics and page gaps. It does not supply product facts, and competitor copy is never reused.</p></div></details>
    <div className="grid gap-3 md:grid-cols-2">{field('focusKeyword','Focus keyword')}{field('secondaryKeywords','Secondary keywords (comma separated)')}{field('altPartNumbers','Alternate part numbers')}{field('slug','Slug')}</div>
    <div className="space-y-2"><div className="flex items-center justify-between"><strong className="text-xs uppercase tracking-wider">Product Description Draft</strong><button type="button" disabled={loading || !facts.title || !facts.partNumber || !facts.brandName || !facts.categoryName || !facts.condition} onClick={() => generate('description')} className="border border-[#008C95] px-3 py-2 text-[10px] font-bold uppercase text-[#008C95] disabled:opacity-50">{loading ? 'Generating…' : 'Generate Description'}</button></div><textarea className="w-full border p-3 text-xs min-h-32" placeholder="Generate from the verified name and specifications, then review and edit before saving." value={value.description || ''} onChange={e => change('description', e.target.value)} /><p className="text-[10px] text-slate-500">Uses the product name, condition, and manually entered specs. Review every claim before saving.</p></div>
    {field('metaTitle','Meta title')}{field('metaDescription','Meta description',true)}{field('summary','Summary',true)}{field('faq','FAQ (one question and answer per block)',true)}{field('imageAlts','Image alt text (comma separated)',true)}
    <label className="flex gap-2 text-xs font-bold"><input type="checkbox" checked={Boolean(value.seoApproved)} onChange={e => change('seoApproved',e.target.checked)} /> Approved for public pages</label>
    {value.seoGeneratedAt && <p className="text-[10px] text-slate-500">Generated {value.seoGeneratedAt} · Prompt {value.seoPromptVersion || 'v1'}</p>}
    {competitorAnalysis && <div className="border border-sky-200 bg-sky-50 p-4"><h3 className="text-xs font-bold uppercase">Competitor comparison</h3><p className="mt-2 whitespace-pre-wrap text-xs">{competitorAnalysis}</p>{recommendedUpdates.length > 0 && <ul className="mt-3 list-disc pl-5 text-xs">{recommendedUpdates.map((x,i) => <li key={`${x.field}-${i}`}><b>{x.field}:</b> {x.reason}</li>)}</ul>}</div>}
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px]">{scoreChecks.map((item) => <span key={item.label} className={item.pass ? 'text-green-700' : 'text-slate-500'}>{item.pass ? '✓' : '○'} {item.label}</span>)}</div>
    <div className="border bg-slate-50 p-3"><div className="font-medium text-blue-800">{value.metaTitle || 'Search title preview'}</div><div className="text-xs text-green-800">https://tawwakalautomation.com/product/{value.slug || 'product-slug'}</div><p className="text-xs text-slate-600">{value.metaDescription || 'Search description preview'}</p></div>
  </section>;
}
