import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { PROMPT_VERSION, SEO_SYSTEM_PROMPT } from '@/lib/seo/prompt';
import { normalizeSeoDraft, validateSeo, type SeoInput } from '@/lib/seo/validate';

export const runtime = 'nodejs';
const requests = new Map<string, number[]>();
const limit = 20;
const hourMs = 60 * 60 * 1000;

function outputText(body: any): string {
  const item = body?.output?.find?.((x: any) => x.type === 'message');
  return item?.content?.find?.((x: any) => x.type === 'output_text')?.text || '';
}

async function generate(input: SeoInput, retry = false): Promise<any> {
  const key = process.env.XAI_API_KEY;
  const model = process.env.XAI_MODEL;
  if (!key || !model) throw new Error('SEO generation is not configured. Set XAI_API_KEY and XAI_MODEL on the server.');
  const extra = input as any;
  const facts = {
    name: input.name, brand: input.brand, partNumber: input.partNumber,
    modelSeries: (input as any).modelSeries || '', category: (input as any).category || '',
    sector: (input as any).sector || '', condition: /new/i.test(input.condition) ? 'New' : /refurb|recondition/i.test(input.condition) ? 'Refurbished' : 'Used',
    specs: input.specs || [], price: input.price ?? null, warranty: input.warranty ?? null,
    testMethod: (input as any).testMethod ?? null, stockQty: input.stockQty ?? null,
    datasheetUrl: (input as any).datasheetUrl ?? null,
  };
  const competitorUrls: string[] = Array.isArray(extra.competitorUrls) ? extra.competitorUrls.slice(0, 3) : [];
  const researchRequest = competitorUrls.length || extra.targetKeyword
    ? `\nTARGET_KEYWORD: ${String(extra.targetKeyword || '').slice(0, 200)}\nCOMPETITOR_URLS: ${JSON.stringify(competitorUrls)}\nCURRENT_PAGE: ${JSON.stringify(extra.currentSeo || {})}`
    : '';
  const outputSchema = {
    type: 'object', additionalProperties: false,
    properties: {
      focus_keyword: { type: 'string' }, secondary_keywords: { type: 'array', items: { type: 'string' } },
      alt_part_numbers: { type: 'array', items: { type: 'string' } }, meta_title: { type: 'string' },
      meta_description: { type: 'string' }, slug: { type: 'string' }, summary: { type: 'string' },
      description: { type: 'string' }, faq: { type: 'array', items: { type: 'object', additionalProperties: false, properties: { q: { type: 'string' }, a: { type: 'string' } }, required: ['q', 'a'] } },
      image_alts: { type: 'array', items: { type: 'string' } }, missing_info: { type: 'array', items: { type: 'string' } },
      competitor_analysis: { type: 'string' }, recommended_updates: { type: 'array', items: { type: 'object', additionalProperties: false, properties: { field: { type: 'string' }, reason: { type: 'string' } }, required: ['field', 'reason'] } },
    },
    required: ['focus_keyword', 'secondary_keywords', 'alt_part_numbers', 'meta_title', 'meta_description', 'slug', 'summary', 'description', 'faq', 'image_alts', 'missing_info', 'competitor_analysis', 'recommended_updates'],
  };
  const response = await fetch('https://api.x.ai/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(30_000),
    body: JSON.stringify({
      model, temperature: 0.3, store: false,
      input: [
        { role: 'system', content: SEO_SYSTEM_PROMPT },
        { role: 'user', content: `${retry ? 'Previous response was not valid JSON. Return a corrected JSON object only.\n' : ''}PRODUCT: ${JSON.stringify(facts)}${researchRequest}` },
      ],
      ...(competitorUrls.length ? { tools: [{ type: 'web_search' }] } : {}),
      text: { format: { type: 'json_schema', name: 'seo_product_draft', schema: outputSchema } },
    }),
  });
  if (!response.ok) {
    const providerError = (await response.text()).slice(0, 500);
    throw new Error(`Grok request failed (${response.status}): ${providerError}`);
  }
  const body = await response.json();
  const text = outputText(body);
  try { return JSON.parse(text); }
  catch (error) {
    if (!retry) return generate(input, true);
    throw new Error('Grok returned invalid JSON twice. Please retry or edit the SEO fields manually.');
  }
}

export async function POST(request: Request) {
  const session: any = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const adminId = String(session.id || session._id || session.email || session.sub || 'admin');
  const now = Date.now();
  const recent = (requests.get(adminId) || []).filter((timestamp) => now - timestamp < hourMs);
  if (recent.length >= limit) return NextResponse.json({ error: 'SEO generation limit reached. Try again later.' }, { status: 429 });
  recent.push(now); requests.set(adminId, recent);

  let body: any;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }
  const input: SeoInput = {
    name: String(body.name || '').trim(), brand: String(body.brand || '').trim(),
    partNumber: String(body.partNumber || '').trim(), condition: String(body.condition || '').trim(),
    specs: Array.isArray(body.specs) ? body.specs.filter((x: any) => x && typeof x.label === 'string' && typeof x.value === 'string').slice(0, 100).map((x: any) => ({ label: x.label.slice(0, 120), value: x.value.slice(0, 500) })) : [],
    price: typeof body.price === 'number' && Number.isFinite(body.price) ? body.price : null,
    warranty: typeof body.warranty === 'string' ? body.warranty.slice(0, 200) : null,
    stockQty: typeof body.stockQty === 'number' && Number.isFinite(body.stockQty) ? body.stockQty : null,
  } as SeoInput;
  Object.assign(input, {
    modelSeries: typeof body.modelSeries === 'string' ? body.modelSeries.slice(0, 200) : '',
    category: typeof body.category === 'string' ? body.category.slice(0, 200) : '',
    sector: typeof body.sector === 'string' ? body.sector.slice(0, 100) : '',
    testMethod: typeof body.testMethod === 'string' ? body.testMethod.slice(0, 300) : null,
    datasheetUrl: typeof body.datasheetUrl === 'string' ? body.datasheetUrl.slice(0, 1000) : null,
    targetKeyword: typeof body.targetKeyword === 'string' ? body.targetKeyword.slice(0, 200) : '',
    competitorUrls: Array.isArray(body.competitorUrls) ? body.competitorUrls.slice(0, 3).filter((url: any) => typeof url === 'string' && /^https:\/\//i.test(url)).map((url: string) => url.slice(0, 1000)) : [],
    currentSeo: body.currentSeo && typeof body.currentSeo === 'object' ? { metaTitle: String(body.currentSeo.metaTitle || '').slice(0, 200), metaDescription: String(body.currentSeo.metaDescription || '').slice(0, 300), slug: String(body.currentSeo.slug || '').slice(0, 200), summary: String(body.currentSeo.summary || '').slice(0, 1000), description: String(body.currentSeo.description || '').slice(0, 4000), keywords: Array.isArray(body.currentSeo.keywords) ? body.currentSeo.keywords.slice(0, 10).map(String) : [] } : {},
  });
  if (!input.name || !input.brand || !input.partNumber || !input.condition || !(input as any).category) {
    return NextResponse.json({ error: 'Name, brand, part number, category, and condition are required.' }, { status: 400 });
  }
  const started = Date.now();
  try {
    const raw = await generate(input);
    const errors = validateSeo(raw, input);
    const seo = normalizeSeoDraft(raw);
    console.info(JSON.stringify({ event: 'seo_generate', productId: String(body.productId || ''), promptVersion: PROMPT_VERSION, success: true, latencyMs: Date.now() - started }));
    return NextResponse.json({ seo, errors, missing_info: seo.missingInfo, generatedAt: new Date().toISOString(), promptVersion: PROMPT_VERSION });
  } catch (error: any) {
    console.error(JSON.stringify({ event: 'seo_generate', productId: String(body.productId || ''), promptVersion: PROMPT_VERSION, success: false, latencyMs: Date.now() - started, error: error?.message || 'unknown error' }));
    return NextResponse.json({ error: error?.name === 'TimeoutError' ? 'Grok request timed out after 30 seconds.' : error?.message || 'SEO generation failed.' }, { status: 502 });
  }
}
