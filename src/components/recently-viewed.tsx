'use client';
import { T } from '@/components/lang';
import { useEffect, useState } from 'react';
import type { ProductCard as Card } from '@/lib/queries';
import { recommendations } from '@/app/actions/recommend';
import { recentViews } from './cart-provider';
import { ProductCard } from './product-card';

export function RecentlyViewed({ exclude }: { exclude?: number }) {
  const [items, setItems] = useState<Card[]>([]);
  useEffect(() => {
    const ids = recentViews().filter((x) => x !== exclude);
    if (ids.length) recommendations(ids).then((r) => setItems(r.recent)).catch(() => {});
  }, [exclude]);
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-11 lg:px-6">
      <div className="text-center"><h2 className="text-2xl font-semibold md:text-3xl"><T>Recently viewed</T></h2><p className="mt-2 text-muted"><T>Pick up where you left off.</T></p></div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
        {items.slice(0, 4).map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
      </div>
    </section>
  );
}
