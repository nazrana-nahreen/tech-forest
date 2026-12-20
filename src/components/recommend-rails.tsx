'use client';
import { T } from '@/components/lang';
import { useEffect, useState } from 'react';
import type { ProductCard as Card } from '@/lib/queries';
import { recommendations } from '@/app/actions/recommend';
import { recentViews } from './cart-provider';
import { ProductCard } from './product-card';
import { cn } from '@/lib/utils';

type Tab = { key: string; label: string; items: Card[] };

/** "You might also like": tabs for best sellers, recently viewed, picks for you, bought together. */
export function RecommendRails({ title = 'You might also like', best, together, exclude, wished = [] }: {
  title?: string; best: Card[]; together?: Card[]; exclude?: number; wished?: number[];
}) {
  const [recent, setRecent] = useState<Card[]>([]);
  const [picks, setPicks] = useState<Card[]>([]);
  useEffect(() => {
    const ids = recentViews().filter((x) => x !== exclude);
    recommendations(ids).then((r) => { setRecent(r.recent); setPicks(r.picks.filter((x) => x.id !== exclude)); }).catch(() => {});
  }, [exclude]);

  const tabs: Tab[] = [
    ...(together?.length ? [{ key: 'together', label: 'Frequently bought together', items: together }] : []),
    { key: 'best', label: 'Best sellers', items: best.filter((x) => x.id !== exclude) },
    ...(picks.length ? [{ key: 'picks', label: 'Picked for you', items: picks }] : []),
    ...(recent.length ? [{ key: 'recent', label: 'Recently viewed', items: recent }] : []),
  ];
  const [active, setActive] = useState(tabs[0].key);
  const tab = tabs.find((t) => t.key === active) ?? tabs[0];

  return (
    <section className="mx-auto max-w-7xl px-4 py-11 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold md:text-3xl"><T>{title}</T></h2>
        </div>
        <div role="tablist" className="flex flex-wrap gap-5 border-b border-ink/15">
          {tabs.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab.key === t.key} onClick={() => setActive(t.key)}
              className={cn('-mb-px border-b-[3px] pb-2 pt-1 text-[13.5px] font-semibold transition', tab.key === t.key ? 'border-forest text-ink' : 'border-transparent text-muted hover:text-forest')}>
              <T>{t.label}</T>
            </button>
          ))}
        </div>
      </div>
      <div key={tab.key} className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
        {tab.items.slice(0, 4).map((p, i) => <ProductCard key={p.id} p={p} index={i} wished={wished.includes(p.id)} />)}
      </div>
    </section>
  );
}
