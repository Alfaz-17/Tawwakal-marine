'use client';

export function ProductFormGuide({ title, category, hasPhoto, status, seoApproved }: { title: string; category: string; hasPhoto: boolean; status: string; seoApproved: boolean }) {
  const steps = [
    { title: 'Required to save', detail: 'Enter a product name and choose a category.', done: Boolean(title.trim() && category), required: true },
    { title: 'Required to show on the website', detail: 'Set status to Published and add at least one real product photo.', done: status === 'published' && hasPhoto, required: true },
    { title: 'Recommended for Google', detail: 'Add the part number and brand, generate SEO, review it, then approve it.', done: seoApproved, required: false },
  ];
  return <section className="rounded border border-slate-200 bg-white p-5 sm:p-6" aria-label="Product setup steps">
    <h2 className="text-sm font-bold text-slate-900">What do I need to fill in?</h2>
    <p className="mt-1 text-xs text-slate-600">You can save with the two required fields. The other product details are optional and can be completed later.</p>
    <ol className="mt-4 grid gap-3 md:grid-cols-3">{steps.map((step, index) => <li key={step.title} className="flex gap-3 rounded border border-slate-100 bg-slate-50 p-3">
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${step.done ? 'bg-green-100 text-green-800' : step.required ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>{step.done ? '✓' : index + 1}</span>
      <div><div className="text-xs font-bold text-slate-900">{step.title} <span className="font-normal text-slate-500">({step.required ? 'required' : 'recommended'})</span></div><p className="mt-1 text-[11px] leading-relaxed text-slate-600">{step.detail}</p></div>
    </li>)}</ol>
  </section>;
}
