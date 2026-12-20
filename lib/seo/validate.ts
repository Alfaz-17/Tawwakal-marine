export type SeoInput = {
  name: string;
  brand: string;
  partNumber: string;
  condition: string;
  price?: number | null;
  warranty?: string | null;
  stockQty?: number | null;
  specs?: Array<{ label: string; value: string }>;
  modelSeries?: string;
  category?: string;
  testMethod?: string | null;
};

export function normalizeSlugPartToken(partNumber?: string): string {
  return String(partNumber || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function repairSeoSlug(
  rawSlug: string,
  input: Pick<SeoInput, 'brand' | 'partNumber' | 'name'>
): string {
  const pnSlug = normalizeSlugPartToken(input.partNumber);
  let slug = normalizeSlugPartToken(rawSlug);

  if (!slug) {
    slug = normalizeSlugPartToken(
      [input.brand, input.partNumber, input.name].filter(Boolean).join(' ')
    );
  }

  if (pnSlug && !slug.includes(pnSlug)) {
    const compactPn = pnSlug.replace(/-/g, '');
    if (compactPn && slug.includes(compactPn)) {
      slug = slug.replace(compactPn, pnSlug);
    } else {
      const brandSlug = normalizeSlugPartToken(input.brand);
      if (brandSlug && (slug === brandSlug || slug.startsWith(`${brandSlug}-`))) {
        const rest = slug.slice(brandSlug.length).replace(/^-+/, '');
        slug = [brandSlug, pnSlug, rest].filter(Boolean).join('-');
      } else {
        slug = [slug, pnSlug].filter(Boolean).join('-');
      }
    }
    slug = slug.replace(/-+/g, '-').replace(/^-+|-+$/g, '');
  }

  return slug;
}

function isNewCondition(condition?: string): boolean {
  return /^(new|new-unused|new-open-box|brand-new-sealed)$/i.test(String(condition || '').trim());
}

function shortConditionLabel(condition?: string): string {
  if (isNewCondition(condition)) return 'New';
  if (/refurb|recondition/i.test(String(condition || ''))) return 'Refurbished';
  return 'Used';
}

export function repairMetaDescription(rawDescription: string, input: SeoInput): string {
  const collapse = (s: string) => String(s || '').replace(/\s+/g, ' ').trim();
  let text = collapse(rawDescription);

  if (text.length >= 130 && text.length <= 160) {
    return text;
  }

  const trimToWindow = (candidate: string): string => {
    const clean = collapse(candidate);
    if (clean.length <= 160 && clean.length >= 130) return clean;
    const window160 = clean.slice(0, 160);
    const sentenceMatches = [...window160.matchAll(/[.!?](?=\s|$)/g)];
    for (let i = sentenceMatches.length - 1; i >= 0; i--) {
      const end = (sentenceMatches[i].index ?? 0) + 1;
      if (end >= 130 && end <= 160) {
        return window160.slice(0, end).trim();
      }
    }
    const maxBody = 157;
    const slice = clean.slice(0, maxBody);
    const lastSpace = slice.lastIndexOf(' ');
    const cut = (lastSpace >= 127 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-\s]+$/, '');
    const out = `${cut}...`;
    if (out.length >= 130 && out.length <= 160) return out;
    return `${clean.slice(0, 157).trimEnd()}...`.slice(0, 160);
  };

  if (text.length > 160) {
    return trimToWindow(text);
  }

  if (!text) {
    const subject = [input.brand, input.partNumber, input.name]
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ');
    text = `${subject} in ${shortConditionLabel(input.condition).toLowerCase()} condition.`;
  }

  const base = /[.!?]$/.test(text) ? text : `${text}.`;
  const tails = [
    'Request quotation today.',
    'Request availability & quotation today.',
    'Request availability, photos and B2B quotation from us.',
    'Request availability, photos and a quotation from Tawwakal Bhavnagar.',
    'Request availability, unit photos and a quotation from Tawwakal Marine & Automation.',
    'Request availability, unit photos and a B2B quotation from Tawwakal Marine & Automation, Bhavnagar.',
    'Supplied by Tawwakal Marine & Automation, Bhavnagar, India. Request current availability, unit photos and quotation.',
    'Supplied by Tawwakal Marine & Automation, Bhavnagar, Gujarat, India. Request current availability, unit photos and a B2B quotation.',
  ];

  for (const tail of tails) {
    const combined = `${base} ${tail}`.trim();
    if (combined.length >= 130 && combined.length <= 160) {
      return combined;
    }
  }

  return trimToWindow(`${base} ${tails[tails.length - 1]}`);
}

export function repairMetaTitle(rawTitle: string, input: SeoInput): string {
  const collapse = (s: string) => String(s || '').replace(/\s+/g, ' ').trim();
  const pn = String(input.partNumber || '').trim();
  let title = collapse(rawTitle);

  if (!title) {
    title = collapse([input.brand, pn, input.name].filter(Boolean).join(' '));
  }

  if (pn && !title.toLowerCase().includes(pn.toLowerCase())) {
    title = collapse([input.brand, pn, title || input.name].filter(Boolean).join(' '));
  }

  const suffixes = [' | Tawwakal Marine & Automation', ' | Tawwakal Automation', ' | Tawwakal'];
  if (title.length < 40) {
    for (const suffix of suffixes) {
      const candidate = `${title}${suffix}`;
      if (candidate.length >= 40 && candidate.length <= 62) {
        return candidate;
      }
    }
    const expanded = collapse([input.brand, pn, input.name, '| Tawwakal Automation'].filter(Boolean).join(' '));
    if (expanded.length >= 40 && expanded.length <= 62) return expanded;
    if (expanded.length < 40) {
      return `${expanded} India`.slice(0, 62);
    }
    title = expanded;
  }

  if (title.length > 62) {
    for (const suffix of suffixes) {
      if (title.endsWith(suffix)) {
        const stripped = title.slice(0, -suffix.length).trim();
        if (stripped.length >= 40 && stripped.length <= 62 && (!pn || stripped.toLowerCase().includes(pn.toLowerCase()))) {
          return stripped;
        }
      }
    }
    const candidate = pn && !title.slice(0, 62).toLowerCase().includes(pn.toLowerCase())
      ? collapse([input.brand, pn, input.name].filter(Boolean).join(' '))
      : title;
    if (candidate.length <= 62 && candidate.length >= 40) return candidate;
    const slice = candidate.slice(0, 62);
    const lastSpace = slice.lastIndexOf(' ');
    const cut = (lastSpace >= 40 ? slice.slice(0, lastSpace) : slice).replace(/[|,\-\s]+$/, '');
    if (cut.length >= 40 && (!pn || cut.toLowerCase().includes(pn.toLowerCase()))) {
      return cut;
    }
    const baseWithPn = collapse([pn, input.name, '| Tawwakal'].filter(Boolean).join(' '));
    if (baseWithPn.length <= 62 && baseWithPn.length >= 40) return baseWithPn;
    return baseWithPn.slice(0, 62).trim();
  }

  return title;
}

export function repairSeoDraft(raw: any, input: SeoInput): any {
  const draft = raw && typeof raw === 'object' ? { ...raw } : {};
  const pn = String(input.partNumber || '').trim();
  const condLabel = shortConditionLabel(input.condition).toLowerCase();

  draft.slug = repairSeoSlug(String(draft.slug || ''), input);
  draft.meta_description = repairMetaDescription(String(draft.meta_description || ''), input);
  draft.meta_title = repairMetaTitle(String(draft.meta_title || ''), input);

  if (!String(draft.description || '').trim()) {
    const subject = [input.brand, pn, input.name].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    const specText = (input.specs || [])
      .filter((s) => s.label && s.value)
      .map((s) => `${s.label}: ${s.value}`)
      .join('; ');
    draft.description = `${subject} supplied in ${condLabel} condition by Tawwakal Marine & Automation.${specText ? ` Specifications: ${specText}.` : ''} Contact our Bhavnagar team for availability and quotation.`;
  }

  const rawSecondary = Array.isArray(draft.secondary_keywords) ? draft.secondary_keywords : [];
  const seenKw = new Set<string>();
  const uniqueSecondary: string[] = [];
  for (const kw of rawSecondary) {
    const clean = String(kw || '').replace(/\s+/g, ' ').trim();
    const key = clean.toLowerCase();
    if (!clean || seenKw.has(key)) continue;
    seenKw.add(key);
    uniqueSecondary.push(clean);
    if (uniqueSecondary.length === 6) break;
  }
  const fallbackModifiers = [
    [pn, condLabel].filter(Boolean).join(' '),
    [input.brand, pn, 'India'].filter(Boolean).join(' '),
    [pn, 'replacement'].filter(Boolean).join(' '),
    [input.name, 'marine automation'].filter(Boolean).join(' '),
    [pn, 'specification'].filter(Boolean).join(' '),
  ];
  for (const mod of fallbackModifiers) {
    if (uniqueSecondary.length >= 4) break;
    const clean = mod.replace(/\s+/g, ' ').trim();
    const key = clean.toLowerCase();
    if (clean && !seenKw.has(key)) {
      seenKw.add(key);
      uniqueSecondary.push(clean);
    }
  }
  draft.secondary_keywords = uniqueSecondary;

  return draft;
}

export function validateSeo(value: any, input: SeoInput): string[] {
  const errors: string[] = [];
  const title = String(value?.meta_title || '');
  const description = String(value?.meta_description || '');
  const slug = String(value?.slug || '');
  const pn = String(input.partNumber || '').trim();
  const pnSlug = normalizeSlugPartToken(pn);

  if (title.length < 40 || title.length > 62) errors.push('Meta title must be 40–62 characters.');
  if (pn && !title.toLowerCase().includes(pn.toLowerCase())) errors.push('Meta title must include the exact part number.');
  if (description.length < 130 || description.length > 160) errors.push('Meta description must be 130–160 characters.');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.push('Slug must use lowercase letters, numbers, and hyphens only.');
  if (pnSlug && !slug.toLowerCase().includes(pnSlug)) errors.push('Slug must include the part number.');

  const nonNew = !isNewCondition(input.condition);
  const allText = [title, description, value?.summary, value?.description, ...(value?.faq || []).flatMap((x: any) => [x?.q, x?.a])].join(' ');
  if (nonNew && /\b(genuine|original|oem\s+warranty|certified|brand\s+new)\b/i.test(allText)) {
    errors.push('SEO text contains wording prohibited for Used or Refurbished condition.');
  }

  const collectNumbers = (raw?: string | null) => String(raw || '').match(/\b\d+(?:[.,]\d+)?/g) || [];
  const nums = [...allText.matchAll(/\b\d+(?:[.,]\d+)?/g)].map(m => m[0]);
  const allowed = new Set([
    ...(input.specs || []).flatMap(s => [...collectNumbers(s.label), ...collectNumbers(s.value)]),
    ...(pn.match(/\d+/g) || []),
    ...collectNumbers(pn),
    ...collectNumbers(input.name),
    ...collectNumbers(input.modelSeries),
    ...collectNumbers(input.category),
    ...collectNumbers(input.testMethod),
    ...collectNumbers(input.warranty),
  ]);
  if (input.price != null) allowed.add(String(input.price));
  if (input.stockQty != null) allowed.add(String(input.stockQty));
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
