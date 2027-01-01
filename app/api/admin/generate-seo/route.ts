import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DEFAULT_PRODUCT_WARRANTY } from '@/lib/seo/product-seo';
import { PROMPT_VERSION, SEO_SYSTEM_PROMPT } from '@/lib/seo/prompt';
import {
  normalizeSeoDraft,
  repairSeoDraft,
  repairSeoSlug,
  validateSeo,
  type SeoInput,
} from '@/lib/seo/validate';

export const runtime = 'nodejs';
const requests = new Map<string, number[]>();
const limit = 20;
const hourMs = 60 * 60 * 1000;

const GROQ_RESPONSES_URL = 'https://api.groq.com/openai/v1/responses';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

function outputText(body: any): string {
  if (typeof body?.output_text === 'string' && body.output_text) return body.output_text;
  const messages = Array.isArray(body?.output) ? body.output.filter((x: any) => x?.type === 'message') : [];
  const last = messages[messages.length - 1];
  if (!Array.isArray(last?.content)) return '';
  return last.content
    .filter((x: any) => x?.type === 'output_text' && typeof x.text === 'string')
    .map((x: any) => x.text)
    .join('');
}

async function callGroq(key: string, payload: Record<string, any>, timeoutMs: number): Promise<string> {
  const response = await fetch(GROQ_RESPONSES_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const providerError = (await response.text()).slice(0, 500);
    throw new Error(`Groq request failed (${response.status}): ${providerError}`);
  }
  return outputText(await response.json());
}

async function researchCompetitors(
  key: string,
  model: string,
  competitorUrls: string[],
  targetKeyword: string,
  currentSeo: Record<string, any>
): Promise<string> {
  if (!competitorUrls.length) return '';
  if (!/^openai\/gpt-oss-/i.test(model)) {
    return '\nCOMPETITOR_RESEARCH_NOTE: Live web browsing is only supported on openai/gpt-oss-* models. Say the competitor pages could not be accessed instead of guessing.';
  }
  try {
    const notes = await callGroq(
      key,
      {
        model,
        temperature: 0.2,
        max_output_tokens: 2048,
        reasoning: { effort: 'low' },
        tools: [{ type: 'browser_search' }],
        input: [
          {
            role: 'system',
            content: 'Visit the provided competitor URLs and summarize only observed page topics, FAQs, trust details, and keyword framing vs CURRENT_PAGE. Do not copy copy verbatim. If a URL cannot be accessed, say so explicitly.',
          },
          {
            role: 'user',
            content: `TARGET_KEYWORD: ${targetKeyword}\nCOMPETITOR_URLS: ${JSON.stringify(competitorUrls)}\nCURRENT_PAGE: ${JSON.stringify(currentSeo)}`,
          },
        ],
      },
      45_000
    );
    return notes ? `\nCOMPETITOR_RESEARCH_NOTES:\n${notes.slice(0, 4000)}` : '\nCOMPETITOR_RESEARCH_NOTE: No competitor page details were returned.';
  } catch (error: any) {
    return `\nCOMPETITOR_RESEARCH_NOTE: Competitor pages could not be accessed (${error?.message || 'request failed'}). Say so instead of guessing.`;
  }
}

async function generate(
  input: SeoInput,
  attempt = 0,
  cachedNotes?: string,
  repairNote = '',
  targetField = ''
): Promise<any> {
  const key = process.env.GROQ_API_KEY?.trim();
  const model = (process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
  if (!key) throw new Error('SEO generation is not configured. Set GROQ_API_KEY on the server.');
  const extra = input as any;
  const facts = {
    name: input.name,
    brand: input.brand,
    partNumber: input.partNumber,
    modelSeries: extra.modelSeries || '',
    category: extra.category || '',
    sector: extra.sector || '',
    condition: /^(new|new-unused|new-open-box|brand-new-sealed)$/i.test(input.condition)
      ? 'New'
      : /refurb|recondition/i.test(input.condition)
        ? 'Refurbished'
        : 'Used',
    specs: input.specs || [],
    price: input.price ?? null,
    warranty: input.warranty ?? null,
    testMethod: extra.testMethod ?? null,
    stockQty: input.stockQty ?? null,
    datasheetUrl: extra.datasheetUrl ?? null,
  };
  const competitorUrls: string[] = Array.isArray(extra.competitorUrls) ? extra.competitorUrls.slice(0, 3) : [];
  const targetKeyword = String(extra.targetKeyword || '').slice(0, 200);
  const currentSeo = extra.currentSeo || {};
  const competitorNotes = cachedNotes ?? await researchCompetitors(key, model, competitorUrls, targetKeyword, currentSeo);
  const researchRequest = competitorUrls.length || targetKeyword
    ? `\nTARGET_KEYWORD: ${targetKeyword}\nCOMPETITOR_URLS: ${JSON.stringify(competitorUrls)}\nCURRENT_PAGE: ${JSON.stringify(currentSeo)}${competitorNotes}`
    : '';
  const fieldFocusNote = targetField
    ? `PRIORITY FIELD: Ensure "${targetField}" is carefully crafted and strictly compliant with all rules.\n`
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
  const supportsReasoning = /^openai\/gpt-oss-|^qwen\//i.test(model);
  const text = await callGroq(
    key,
    {
      model,
      temperature: attempt > 0 ? 0.15 : 0.3,
      max_output_tokens: 4096,
      ...(supportsReasoning ? { reasoning: { effort: 'low' } } : {}),
      input: [
        { role: 'system', content: SEO_SYSTEM_PROMPT },
        { role: 'user', content: `${fieldFocusNote}${repairNote ? `${repairNote}\n` : ''}PRODUCT: ${JSON.stringify(facts)}${researchRequest}` },
      ],
      text: { format: { type: 'json_schema', name: 'seo_product_draft', strict: true, schema: outputSchema } },
    },
    60_000
  );
  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    if (attempt < 1) {
      return generate(
        input,
        attempt + 1,
        competitorNotes,
        'Previous response was not valid JSON. Return a corrected JSON object only.',
        targetField
      );
    }
    throw new Error('Groq returned invalid JSON twice. Please retry or edit the SEO fields manually.');
  }

  parsed.slug = repairSeoSlug(String(parsed.slug || ''), input);

  const validationErrors = validateSeo(parsed, input);
  if (validationErrors.length > 0 && attempt < 1) {
    const titleLen = String(parsed.meta_title || '').length;
    const descLen = String(parsed.meta_description || '').length;
    const repairInstructions = [
      'Your previous JSON failed these validation checks — fix ONLY the failing fields while keeping all facts accurate:',
      ...validationErrors.map((err) => `- ${err}`),
      `Current counts: meta_title is ${titleLen} chars (must be 40-62), meta_description is ${descLen} chars (must be 130-160), slug is "${parsed.slug}".`,
      `Previous JSON: ${JSON.stringify(parsed)}`,
    ].join('\n');
    return generate(input, attempt + 1, competitorNotes, repairInstructions, targetField);
  }

  return repairSeoDraft(parsed, input);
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

  const targetField = typeof body.targetField === 'string' ? body.targetField.slice(0, 60) : '';
  const input: SeoInput = {
    name: String(body.name || '').trim(),
    brand: String(body.brand || '').trim(),
    partNumber: String(body.partNumber || body.modelNumber || '').trim(),
    condition: String(body.condition || '').trim() || 'used-tested',
    specs: Array.isArray(body.specs) ? body.specs.filter((x: any) => x && typeof x.label === 'string' && typeof x.value === 'string').slice(0, 100).map((x: any) => ({ label: x.label.slice(0, 120), value: x.value.slice(0, 500) })) : [],
    price: typeof body.price === 'number' && Number.isFinite(body.price) ? body.price : null,
    warranty: typeof body.warranty === 'string' && body.warranty.trim()
      ? body.warranty.trim().slice(0, 200)
      : DEFAULT_PRODUCT_WARRANTY,
    stockQty: typeof body.stockQty === 'number' && Number.isFinite(body.stockQty) ? body.stockQty : null,
  };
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

  if (!input.name) {
    return NextResponse.json({ error: 'Product name is required for AI SEO generation.' }, { status: 400 });
  }
  if (targetField !== 'description' && !input.partNumber) {
    return NextResponse.json({ error: 'Part number is required so the generated slug and meta title include it.' }, { status: 400 });
  }

  const started = Date.now();
  try {
    const raw = await generate(input, 0, undefined, '', targetField);
    const errors = validateSeo(raw, input);
    const seo = normalizeSeoDraft(raw);
    console.info(JSON.stringify({ event: 'seo_generate', productId: String(body.productId || ''), promptVersion: PROMPT_VERSION, success: true, latencyMs: Date.now() - started }));
    return NextResponse.json({ seo, errors, missing_info: seo.missingInfo, generatedAt: new Date().toISOString(), promptVersion: PROMPT_VERSION });
  } catch (error: any) {
    console.error(JSON.stringify({ event: 'seo_generate', productId: String(body.productId || ''), promptVersion: PROMPT_VERSION, success: false, latencyMs: Date.now() - started, error: error?.message || 'unknown error' }));
    return NextResponse.json({ error: error?.name === 'TimeoutError' ? 'Groq request timed out. Please try again.' : error?.message || 'SEO generation failed.' }, { status: 502 });
  }
}
