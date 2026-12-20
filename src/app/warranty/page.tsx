import type { Metadata } from 'next';
import { Check, X } from 'lucide-react';
import { getBrands } from '@/lib/queries';

export const metadata: Metadata = { title: 'Warranty policy' };

export default async function Warranty() {
  const brands = await getBrands();
  return (
    <>
      <section className="logs">
        <div className="mx-auto max-w-7xl px-4 py-9 lg:px-6">
          <p className="eyebrow !text-amber">Warranty policy</p>
          <h1 className="mt-2 text-4xl font-bold md:text-5xl">Honest warranty, no runaround.</h1>
          <p className="mt-2 max-w-2xl text-cream/75">Bring the product and your order code to the shop. We check it, and repair or replace it under the brand warranty below.</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-9 lg:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <div key={b.slug} className="card flex items-center gap-4 p-5">
              <span className="grid size-11 place-items-center rounded-2xl font-display text-xl font-bold text-white" style={{ background: b.color }}>{b.name.charAt(0)}</span>
              <span><b className="block text-lg">{b.name}</b><span className="text-sm text-muted">{b.warrantyMonths} months warranty</span></span>
            </div>
          ))}
          <div className="card flex items-center gap-4 p-5 ring-2 ring-ember/30">
            <span className="grid size-11 place-items-center rounded-2xl bg-ember font-display text-xl font-bold text-white">R</span>
            <span><b className="block text-lg">Repairs</b><span className="text-sm text-muted">30 days on parts & labour</span></span>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-5">
            <h2 className="text-2xl font-bold text-forest">Covered</h2>
            <ul className="mt-4 space-y-2 text-sm">{['Manufacturing defects', 'Product not working as described', 'Battery holding less than 70% within the warranty period', 'Faults in a part we replaced during a repair'].map((t) => <li key={t} className="flex gap-2"><Check className="size-4 shrink-0 text-forest" />{t}</li>)}</ul>
          </div>
          <div className="card p-5">
            <h2 className="text-2xl font-bold text-ember">Not covered</h2>
            <ul className="mt-4 space-y-2 text-sm">{['Physical damage, cracks or bends', 'Liquid damage', 'Burn marks from wrong chargers or voltage', 'Tampering or repair by someone else', 'Normal wear: scratches, faded colour'].map((t) => <li key={t} className="flex gap-2"><X className="size-4 shrink-0 text-ember" />{t}</li>)}</ul>
          </div>
        </div>
        <div className="card p-5 text-sm leading-relaxed">
          <h2 className="text-2xl font-bold text-forest">How to claim</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-5">
            <li>Bring the product, its box (if you have it) and your order code (TF-…) to the shop.</li>
            <li>We test it in front of you. Most checks take under 30 minutes.</li>
            <li>If it’s covered, we repair or replace it — usually within 3–7 working days for replacements.</li>
          </ol>
          <p className="mt-3 text-muted">Returns: unused items in original packaging can be returned within 3 days of delivery.</p>
        </div>
      </div>
    </>
  );
}
