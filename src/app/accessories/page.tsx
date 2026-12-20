import { T } from '@/components/lang';
import { getT } from '@/lib/lang';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SlidersHorizontal, X } from 'lucide-react';
import { categoryCounts, getBrands, getCategories, listProducts } from '@/lib/queries';
import { wishedIds } from '../actions/wishlist';
import { ProductGrid } from '@/components/product-card';
import { LineIcon } from '@/components/line-icon';
import { Crumbs } from '@/components/crumbs';
import { ProductArt } from '@/components/product-art';
import { CATEGORY_HEX, cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Accessories' };

const SORTS = [
  ['', 'Recommended'], ['newest', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'],
  ['rating', 'Top rated'], ['discount', 'Biggest discount'],
];
const PRICES: [string, number?, number?][] = [['Under ৳1,000', 0, 999], ['৳1,000 – ৳3,000', 1000, 3000], ['৳3,000 – ৳7,000', 3000, 7000], ['Above ৳7,000', 7000]];

export default async function Accessories({ searchParams }: PageProps<'/accessories'>) {
  const tr = await getT();
  const sp = await searchParams;
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };
  const f = {
    q: one('q'), category: one('category'), brand: one('brand'), sort: one('sort'),
    min: Number(one('min')) || undefined, max: Number(one('max')) || undefined,
    instock: one('instock') === '1', offers: one('offers') === '1', isNew: one('new') === '1',
  };
  const [cats, brands, items, wished, counts] = await Promise.all([getCategories(), getBrands(), listProducts({ ...f, limit: 100 }), wishedIds(), categoryCounts()]);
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
    <div className="grid gap-6 sm:grid-cols-3">
      <div>
        <h3 className="eyebrow"><T>Price</T></h3>
        <ul className="mt-3 space-y-1 text-sm">
          {PRICES.map(([l, a, b]) => (
            <li key={l}><Link href={href({ min: a, max: b })} className={cn('block rounded-xl px-2.5 py-1.5', f.min === a && f.max === b ? 'bg-sand font-semibold' : 'hover:bg-sand')}><T>{l}</T></Link></li>
          ))}
        </ul>
        <form action="/accessories" className="mt-3 flex items-center gap-2">
          {Object.entries({ q: f.q, category: f.category, brand: f.brand, sort: f.sort }).map(([k, v]) => v ? <input key={k} type="hidden" name={k} value={v} /> : null)}
          <input name="min" type="number" min={0} placeholder={tr("Min")} defaultValue={f.min} className="field !min-h-9 !px-3 !py-1.5 text-sm" aria-label={tr("Minimum price")} />
          <input name="max" type="number" min={0} placeholder={tr("Max")} defaultValue={f.max} className="field !min-h-9 !px-3 !py-1.5 text-sm" aria-label={tr("Maximum price")} />
          <button className="btn btn-forest btn-sm !px-3"><T>Go</T></button>
        </form>
      </div>
      <div>
        <h3 className="eyebrow"><T>Brand</T></h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {brands.map((b) => (
            <Link key={b.slug} href={href({ brand: f.brand === b.slug ? '' : b.slug })}
              className={cn('rounded-full px-3 py-1.5 text-xs font-semibold ring-1', f.brand === b.slug ? 'bg-forest text-cream ring-forest' : 'ring-bark/15 hover:ring-forest')}><T>{b.name}</T></Link>
          ))}
        </div>
      </div>
      <div className="space-y-1 text-sm">
        <h3 className="eyebrow mb-3"><T>Show</T></h3>
        {[['instock', 'In stock only', f.instock], ['offers', 'On offer', f.offers], ['new', 'New arrivals', f.isNew]].map(([k, l, on]) => (
          <Link key={k as string} href={href({ [k as string]: on ? '' : 1 })} className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 hover:bg-sand">
            <span className={cn('grid size-4.5 place-items-center rounded-md ring-1', on ? 'bg-ember text-white ring-ember' : 'ring-bark/30')}><T>{on && '✓'}</T></span><T>{l as string}</T>
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Crumbs heading items={cat || f.q ? [['Accessories', '/accessories'], [cat?.name ?? `Results for “${f.q}”`]] : [['Accessories']]} />

      <nav aria-label={tr("Categories")} className="bg-sand/70">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2.5 lg:grid lg:grid-cols-12 lg:px-6">
          {cats.map((c) => {
            const on = cat?.slug === c.slug;
            return (
              <Link key={c.slug} href={href({ category: on ? '' : c.slug })} aria-current={on ? 'true' : undefined}
                className={cn('group flex w-[100px] shrink-0 flex-col items-center rounded-lg px-1 pb-1.5 pt-1 text-center transition lg:w-auto', on ? 'bg-forest text-cream' : 'bg-paper hover:shadow-lift')}>
                <ProductArt icon={c.icon} hex={CATEGORY_HEX[c.slug]} className="size-16 transition-transform duration-500 group-hover:scale-105" />
                <span className="mt-1 flex flex-1 items-center text-[11.5px] font-semibold leading-tight"><T>{c.name}</T></span>
                <span className={cn('text-[11px]', on ? 'text-cream/75' : 'text-muted')}>{counts.get(c.id) ?? 0} <T>items</T></span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 lg:px-6">
        <div>
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <details className="max-sm:w-full [&_summary::-webkit-details-marker]:hidden">
              <summary className="btn btn-outline btn-sm cursor-pointer bg-paper text-forest"><SlidersHorizontal className="size-4" /> <T>Filters</T><T>{active.length > 0 && ` (${active.length})`}</T></summary>
              <div className="card mt-2 p-5 shadow-lift sm:absolute sm:left-0 sm:z-20 sm:w-[720px] sm:max-w-full">{Filters}</div>
            </details>
            <p className="text-sm text-muted"><b className="text-ink">{items.length}</b> <T>{items.length === 1 ? 'product' : 'products'}</T></p>
            <form action="/accessories" className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
              {Object.entries({ q: '', category: f.category, brand: f.brand, min: f.min, max: f.max, instock: f.instock ? 1 : '', offers: f.offers ? 1 : '', new: f.isNew ? 1 : '' })
                .map(([k, v]) => v ? <input key={k} type="hidden" name={k} value={String(v)} /> : null)}
              <input name="q" defaultValue={f.q} placeholder={tr("Search…")} className="field !min-h-10 !w-auto min-w-0 flex-1 !py-2 text-sm sm:!w-56 sm:flex-none" aria-label={tr("Search accessories")} />
              <select name="sort" defaultValue={f.sort} className="field !min-h-10 !w-auto min-w-0 max-w-[40%] !py-2 text-sm sm:max-w-none" aria-label={tr("Sort")}>
                {SORTS.map(([v, l]) => <option key={v} value={v}>{tr(l)}</option>)}
              </select>
              <button className="btn btn-forest btn-sm"><T>Apply</T></button>
            </form>
          </div>
          {active.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {active.map((a) => <Link key={a.label} href={a.href} className="chip bg-sand text-bark hover:bg-ember hover:text-white"><T>{a.label}</T> <X className="size-3" /></Link>)}
              <Link href="/accessories" className="chip text-ember underline"><T>Clear all</T></Link>
            </div>
          )}
          <div className="mt-4">
            {items.length ? <ProductGrid items={items} wished={wished} /> : (
              <div className="card grid place-items-center py-14 text-center">
                <div className="rings grid size-28 place-items-center"><LineIcon name="leaf" className="size-10 text-forest" /></div>
                <p className="mt-4 font-display text-2xl"><T>Nothing matched</T></p>
                <p className="text-sm text-muted"><T>Try a different search or clear the filters.</T></p>
                <Link href="/accessories" className="btn btn-ember mt-5"><T>Show everything</T></Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
