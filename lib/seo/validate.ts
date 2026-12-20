export type SeoInput = {
  name: string; brand: string; partNumber: string; condition: string;
  price?: number | null; warranty?: string | null; stockQty?: number | null;
  specs?: Array<{ label: string; value: string }>;
};

export function validateSeo(value: any, input: SeoInput): string[] {
  const errors: string[] = [];
  const title = String(value?.meta_title || '');
  const description = String(value?.meta_description || '');
  const slug = String(value?.slug || '');
  const pn = input.partNumber.trim();
  if (title.length < 40 || title.length > 62) errors.push('Meta title must be 40–62 characters.');
  if (!title.toLowerCase().includes(pn.toLowerCase())) errors.push('Meta title must include the exact part number.');
  if (description.length < 130 || description.length > 160) errors.push('Meta description must be 130–160 characters.');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.push('Slug must use lowercase letters, numbers, and hyphens only.');
  if (!slug.toLowerCase().includes(pn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))) errors.push('Slug must include the part number.');
  const nonNew = !/^new$/i.test(input.condition);
  const allText = [title, description, value?.summary, value?.description, ...(value?.faq || []).flatMap((x: any) => [x?.q, x?.a])].join(' ');
  if (nonNew && /\b(genuine|original|oem\s+warranty|certified|brand\s+new)\b/i.test(allText)) errors.push('SEO text contains wording prohibited for Used or Refurbished condition.');
  const nums = [...allText.matchAll(/\b\d+(?:[.,]\d+)?/g)].map(m => m[0]);
  const allowed = new Set([...(input.specs || []).flatMap(s => [...String(s.value).matchAll(/\b\d+(?:[.,]\d+)?/g)].map(m => m[0])), ...(input.partNumber.match(/\d+/g) || [])]);
  if (input.price != null) allowed.add(String(input.price));
  if (input.stockQty != null) allowed.add(String(input.stockQty));
  const warrantyNums = String(input.warranty || '').match(/\b\d+(?:[.,]\d+)?/g) || []; warrantyNums.forEach(n => allowed.add(n));
  const unexpected = nums.find(n => !allowed.has(n));
  if (unexpected) errors.push(`SEO text contains number ${unexpected} that is not present in the product facts.`);
  const focus = String(value?.focus_keyword || '').trim();
  if (focus) {
    const count = (String(value?.summary || '').toLowerCase().match(new RegExp(focus.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').toLowerCase(), 'g')) || []).length;
    if (count > 3) errors.push('Focus keyword appears more than three times in the summary.');
  }
  const secondary = Array.isArray(value?.secondary_keywords) ? value.secondary_keywords : [];
  if (secondary.length < 4 || secondary.length > 6) errors.push('Provide 4–6 secondary keywords.');
  if (new Set(secondary.map((x: any) => String(x).toLowerCase().trim())).size !== secondary.length) errors.push('Secondary keywords must be unique.');
  return errors;
}

export function normalizeSeoDraft(value: any) {
  return {
    focusKeyword: String(value.focus_keyword || ''),
    secondaryKeywords: Array.isArray(value.secondary_keywords) ? value.secondary_keywords.map(String) : [],
    alternatePartNumbers: Array.isArray(value.alt_part_numbers) ? value.alt_part_numbers.map(String) : [],
    metaTitle: String(value.meta_title || ''), metaDescription: String(value.meta_description || ''),
    slug: String(value.slug || ''), summary: String(value.summary || ''),
    description: String(value.description || ''),
    faq: Array.isArray(value.faq) ? value.faq.filter((x: any) => x && typeof x.q === 'string' && typeof x.a === 'string').map((x: any) => ({ question: x.q, answer: x.a })) : [],
    imageAlts: Array.isArray(value.image_alts) ? value.image_alts.map(String) : [],
    competitorAnalysis: String(value.competitor_analysis || ''),
    recommendedUpdates: Array.isArray(value.recommended_updates) ? value.recommended_updates.filter((x: any) => x && typeof x.field === 'string' && typeof x.reason === 'string').map((x: any) => ({ field: x.field, reason: x.reason })) : [],
    missingInfo: Array.isArray(value.missing_info) ? value.missing_info.map(String) : [],
  };
}
