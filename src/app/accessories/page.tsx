import Link from 'next/link';
import type { Metadata } from 'next';
import { SlidersHorizontal, X } from 'lucide-react';
import { getBrands, getCategories, listProducts } from '@/lib/queries';
import { wishedIds } from '../actions/wishlist';
import { ProductGrid } from '@/components/product-card';
import { LineIcon } from '@/components/line-icon';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Accessories' };

const SORTS = [
  ['', 'Recommended'], ['newest', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'],
  ['rating', 'Top rated'], ['discount', 'Biggest discount'],
];
const PRICES: [string, number?, number?][] = [['Under ৳1,000', 0, 999], ['৳1,000 – ৳3,000', 1000, 3000], ['৳3,000 – ৳7,000', 3000, 7000], ['Above ৳7,000', 7000]];

export default async function Accessories({ searchParams }: PageProps<'/accessories'>) {
  const sp = await searchParams;
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };
  const f = {
    q: one('q'), category: one('category'), brand: one('brand'), sort: one('sort'),
    min: Number(one('min')) || undefined, max: Number(one('max')) || undefined,
    instock: one('instock') === '1', offers: one('offers') === '1', isNew: one('new') === '1',
  };
  const [cats, brands, items, wished] = await Promise.all([getCategories(), getBrands(), listProducts({ ...f, limit: 100 }), wishedIds()]);
  const cat = cats.find((c) => c.slug === f.category);

  const href = (patch: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    const merged: Record<string, unknown> = { q: f.q, category: f.category, brand: f.brand, sort: f.sort, min: f.min, max: f.max, instock: f.instock ? 1 : '', offers: f.offers ? 1 : '', new: f.isNew ? 1 : '', ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== '' && v !== 0) u.set(k, String(v));
    const s = u.toString();
    return '/accessories' + (s ? `?${s}` : '');
  };
  const active = [
    f.q && { label: `“${f.q}”`, href: href({ q: '' }) },
    cat && { label: cat.name, href: href({ category: '' }) },
    f.brand && { label: brands.find((b) => b.slug === f.brand)?.name ?? f.brand, href: href({ brand: '' }) },
    (f.min || f.max) && { label: `৳${f.min ?? 0}–${f.max ?? '∞'}`, href: href({ min: '', max: '' }) },
    f.instock && { label: 'In stock', href: href({ instock: '' }) },
    f.offers && { label: 'On offer', href: href({ offers: '' }) },
    f.isNew && { label: 'New', href: href({ new: '' }) },
  ].filter(Boolean) as { label: string; href: string }[];

  const Filters = (
    <div className="space-y-6">
      <div>
        <h3 className="eyebrow">Category</h3>
        <ul className="mt-3 space-y-1">
          <li><Link href={href({ category: '' })} className={cn('flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm', !cat ? 'bg-forest text-cream' : 'hover:bg-sand')}><LineIcon name="leaf" className="size-5" /> All accessories</Link></li>
          {cats.map((c) => (
            <li key={c.slug}>
              <Link href={href({ category: c.slug })} className={cn('flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm', cat?.slug === c.slug ? 'bg-forest text-cream' : 'hover:bg-sand')}>
                <LineIcon name={c.icon} className="size-5" /> {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="eyebrow">Price</h3>
        <ul className="mt-3 space-y-1 text-sm">
          {PRICES.map(([l, a, b]) => (
            <li key={l}><Link href={href({ min: a, max: b })} className={cn('block rounded-xl px-2.5 py-1.5', f.min === a && f.max === b ? 'bg-sand font-semibold' : 'hover:bg-sand')}>{l}</Link></li>
          ))}
        </ul>
        <form action="/accessories" className="mt-3 flex items-center gap-2">
          {Object.entries({ q: f.q, category: f.category, brand: f.brand, sort: f.sort }).map(([k, v]) => v ? <input key={k} type="hidden" name={k} value={v} /> : null)}
          <input name="min" type="number" min={0} placeholder="Min" defaultValue={f.min} className="field !min-h-9 !px-3 !py-1.5 text-sm" aria-label="Minimum price" />
          <input name="max" type="number" min={0} placeholder="Max" defaultValue={f.max} className="field !min-h-9 !px-3 !py-1.5 text-sm" aria-label="Maximum price" />
          <button className="btn btn-forest btn-sm !px-3">Go</button>
        </form>
      </div>
      <div>
        <h3 className="eyebrow">Brand</h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {brands.map((b) => (
            <Link key={b.slug} href={href({ brand: f.brand === b.slug ? '' : b.slug })}
              className={cn('rounded-full px-3 py-1.5 text-xs font-semibold ring-1', f.brand === b.slug ? 'bg-forest text-cream ring-forest' : 'ring-bark/15 hover:ring-forest')}>{b.name}</Link>
          ))}
        </div>
      </div>
      <div className="space-y-1 text-sm">
        <h3 className="eyebrow mb-3">Show</h3>
        {[['instock', 'In stock only', f.instock], ['offers', 'On offer', f.offers], ['new', 'New arrivals', f.isNew]].map(([k, l, on]) => (
          <Link key={k as string} href={href({ [k as string]: on ? '' : 1 })} className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 hover:bg-sand">
            <span className={cn('grid size-4.5 place-items-center rounded-md ring-1', on ? 'bg-ember text-white ring-ember' : 'ring-bark/30')}>{on && '✓'}</span>{l as string}
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <section className="logs">
        <div className="mx-auto max-w-7xl px-4 py-7 lg:px-6">
          <p className="eyebrow !text-amber">Accessories</p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">{cat?.name ?? (f.q ? `Results for “${f.q}”` : 'Everything for your tech')}</h1>
          <p className="mt-1 text-sm text-cream/75">Chargers, table lights, headphones, power banks, maker kits and more.</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-4 py-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:px-6">
        <aside className="hidden lg:block"><div className="sticky top-20">{Filters}</div></aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <details className="lg:hidden [&_summary::-webkit-details-marker]:hidden">
              <summary className="btn btn-outline btn-sm cursor-pointer text-forest"><SlidersHorizontal className="size-4" /> Filters</summary>
              <div className="card mt-3 p-4">{Filters}</div>
            </details>
            <p className="text-sm text-muted"><b className="text-ink">{items.length}</b> products</p>
            <form action="/accessories" className="flex w-full items-center gap-2 sm:w-auto">
              {Object.entries({ q: f.q, category: f.category, brand: f.brand, min: f.min, max: f.max, instock: f.instock ? 1 : '', offers: f.offers ? 1 : '', new: f.isNew ? 1 : '' })
                .map(([k, v]) => v ? <input key={k} type="hidden" name={k} value={String(v)} /> : null)}
              <input name="q" defaultValue={f.q} placeholder="Search…" className="field !min-h-10 !w-auto min-w-0 flex-1 !py-2 text-sm sm:!w-56 sm:flex-none" aria-label="Search accessories" />
              <select name="sort" defaultValue={f.sort} className="field !min-h-10 !w-auto min-w-0 max-w-[40%] !py-2 text-sm sm:max-w-none" aria-label="Sort">
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <button className="btn btn-forest btn-sm">Apply</button>
            </form>
          </div>
          {active.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {active.map((a) => <Link key={a.label} href={a.href} className="chip bg-sand text-bark hover:bg-ember hover:text-white">{a.label} <X className="size-3" /></Link>)}
              <Link href="/accessories" className="chip text-ember underline">Clear all</Link>
            </div>
          )}
          <div className="mt-6">
            {items.length ? <ProductGrid items={items} wished={wished} narrow /> : (
              <div className="card grid place-items-center py-14 text-center">
                <div className="rings grid size-28 place-items-center"><LineIcon name="leaf" className="size-10 text-forest" /></div>
                <p className="mt-4 font-display text-2xl">Nothing matched</p>
                <p className="text-sm text-muted">Try a different search or clear the filters.</p>
                <Link href="/accessories" className="btn btn-ember mt-5">Show everything</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
