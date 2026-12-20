'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { GitCompareArrows, ShoppingBag, Star, X } from 'lucide-react';
import { compareProducts } from '@/app/actions/recommend';
import { useCart } from '@/components/cart-provider';
import { LineIcon } from '@/components/line-icon';
import { priceText } from '@/lib/utils';

type Row = Awaited<ReturnType<typeof compareProducts>>[number];

export function CompareView() {
  const tr = useT();
  const { compare, toggleCompare, clearCompare, add } = useCart();
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let live = true;
    compareProducts(compare).then((r) => { if (live) setRows(r); }).catch(() => live && setRows([]));
    return () => { live = false; };
  }, [compare]);

  if (rows === null) return <div className="mt-7 h-64 animate-pulse rounded-3xl bg-sand/60" />;
  if (!rows.length) {
    return (
      <div className="card mt-7 grid place-items-center p-14 text-center">
        <GitCompareArrows className="size-12 text-ember" />
        <p className="mt-3 font-display text-2xl"><T>Nothing to compare yet</T></p>
        <p className="mt-1 text-sm text-muted"><T>Tap the compare button on two or more products to see them side by side.</T></p>
        <Link href="/accessories" className="btn btn-ember mt-5"><T>Browse products</T></Link>
      </div>
    );
  }
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r.specs)))];
  const cols = { gridTemplateColumns: `160px repeat(${rows.length}, minmax(200px, 1fr))` };
  return (
    <div className="mt-8">
      <div className="mb-3 text-right"><button onClick={clearCompare} className="text-sm font-semibold text-muted hover:text-ember"><T>Clear all</T></button></div>
      <div className="overflow-x-auto rounded-3xl bg-paper shadow-soft ring-1 ring-bark/10">
        <div className="min-w-fit">
          <div className="grid border-b border-bark/10" style={cols}>
            <div className="p-4 text-sm font-semibold text-muted"><T>Product</T></div>
            {rows.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="relative border-l border-bark/10 p-4">
                <button onClick={() => toggleCompare(r.id)} aria-label={tr(`Remove ${r.name}`)} className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-sand hover:bg-ember hover:text-white"><X className="size-4" /></button>
                <Link href={`/product/${r.slug}`} className="block">
                  <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl bg-sand text-forest">
                    {r.images[0] ? <img src={r.images[0]} alt="" className="size-full object-cover" /> : <LineIcon name={r.categoryIcon || 'box'} className="size-20" />}
                  </span>
                  <span className="mt-3 line-clamp-2 block font-semibold hover:text-forest"><T>{r.name}</T></span>
                </Link>
                <p className="mt-1 text-lg font-bold text-ember"><T>{priceText(r.price)}</T></p>
                <button onClick={() => add({ id: r.id, slug: r.slug, name: r.name, price: r.price, stock: r.stock, preorder: r.preorder && r.stock <= 0, picks: r.colors[0] ? { Color: r.colors[0].name } : {}, image: r.images[0] ?? null, icon: r.categoryIcon })}
                  disabled={r.price <= 0 || (r.stock <= 0 && !r.preorder)} className="btn btn-forest btn-sm mt-3 w-full"><ShoppingBag className="size-4" /> <T>Add to cart</T></button>
              </motion.div>
            ))}
          </div>
          {[
            ['Brand', (r: Row) => r.brand ?? '—'],
            ['Category', (r: Row) => r.categoryName ?? '—'],
            ['Rating', (r: Row) => (r.reviewCount ? <span className="flex items-center gap-1"><Star className="size-4 fill-amber text-amber" />{r.rating.toFixed(1)} ({r.reviewCount})</span> : 'No reviews')],
            ['Availability', (r: Row) => (r.stock > 0 ? `In stock (${r.stock})` : r.preorder ? 'Pre-order' : 'Out of stock')],
            ['Colours', (r: Row) => r.colors.map((c) => c.name).join(', ') || '—'],
          ].map(([label, fn]) => (
            <CompareRow key={label as string} label={label as string} cols={cols} cells={rows.map((r) => (fn as (r: Row) => React.ReactNode)(r))} />
          ))}
          {keys.map((k) => <CompareRow key={k} label={k} cols={cols} cells={rows.map((r) => r.specs[k] ?? '—')} />)}
        </div>
      </div>
    </div>
  );
}

function CompareRow({ label, cells, cols }: { label: string; cells: React.ReactNode[]; cols: React.CSSProperties }) {
  return (
    <div className="grid border-b border-bark/8 text-sm odd:bg-sand/25" style={cols}>
      <div className="p-4 font-medium text-muted"><T>{label}</T></div>
      {cells.map((c, i) => <div key={i} className="border-l border-bark/10 p-4">{c}</div>)}
    </div>
  );
}
