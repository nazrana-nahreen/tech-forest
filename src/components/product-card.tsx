'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { motion } from 'motion/react';
import { GitCompareArrows, Heart, ShoppingBag, Star } from 'lucide-react';
import type { ProductCard as Card } from '@/lib/queries';
import { toggleWishlist } from '@/app/actions/wishlist';
import { useCart } from './cart-provider';
import { ProductArt } from './product-art';
import { cn, discount, priceText, taka } from '@/lib/utils';

export function ProductCard({ p, wished = false, index = 0 }: { p: Card; wished?: boolean; index?: number }) {
  const tr = useT();
  const { add, toast, compare, toggleCompare } = useCart();
  const router = useRouter();
  const [fav, setFav] = useState(wished);
  const [pending, start] = useTransition();
  const off = discount(p.price, p.comparePrice);
  const pre = p.preorder && p.stock <= 0;
  const sold = p.stock <= 0 && !p.preorder;
  const ask = p.price <= 0;
  const needsChoice = p.options.length > 0;
  const comparing = compare.includes(p.id);

  const buy = 'mt-2 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-forest/12 text-[12.5px] font-semibold text-forest transition hover:bg-forest hover:text-cream disabled:bg-sand disabled:text-muted';

  const heart = () => start(async () => {
    const r = await toggleWishlist(p.id);
    if (r.auth) { router.push(`/account/login?next=${encodeURIComponent(location.pathname + location.search)}`); return; }
    if (r.ok) { setFav(!!r.wished); toast(r.wished ? 'Saved to wishlist' : 'Removed from wishlist'); }
  });

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index, 7) * 0.05 }}
      className="group card relative flex flex-col overflow-hidden transition-shadow hover:shadow-lift"
    >
      <div className="absolute left-2 top-2 z-10 flex flex-col items-start gap-1">
        {off > 0 && <span className="chip bg-red-600 text-white">−{off}%</span>}
        {p.preorder && <span className="chip bg-forest text-cream"><T>Pre-order</T></span>}
        {p.isNew && !off && !p.preorder && <span className="chip bg-amber text-bark"><T>New</T></span>}
        {sold && <span className="chip bg-bark text-cream"><T>Sold out</T></span>}
        {!sold && !pre && p.stock <= 5 && <span className="chip bg-amber/90 text-bark"><T>Only</T> {p.stock} <T>left</T></span>}
      </div>
      <button onClick={() => toggleCompare(p.id, p.name)} aria-pressed={comparing} aria-label={tr(comparing ? 'Remove from compare' : 'Add to compare')}
        className={cn('absolute right-2 top-11 z-10 grid size-8 place-items-center rounded-full shadow-sm ring-1 ring-bark/10 transition hover:scale-110', comparing ? 'bg-forest text-cream' : 'bg-paper/90 text-bark opacity-0 group-hover:opacity-100 max-md:opacity-100')}>
        <GitCompareArrows className="size-4" />
      </button>
      <button onClick={heart} disabled={pending} aria-label={tr(fav ? 'Remove from wishlist' : 'Add to wishlist')} aria-pressed={fav}
        className="absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-paper/90 shadow-sm ring-1 ring-bark/10 transition hover:scale-110">
        <Heart className={cn('size-4', fav ? 'fill-ember text-ember' : 'text-bark')} />
      </button>

      <Link href={`/product/${p.slug}`} className="relative block aspect-square overflow-hidden bg-white">
        {p.images[0] ? (
          <>
            <img src={p.images[0]} alt={p.name} className="relative size-full object-contain transition duration-500 group-hover:scale-[1.03]" loading="lazy" />
            {p.images[1] && <img src={p.images[1]} alt="" className="absolute inset-0 size-full bg-white object-contain opacity-0 transition duration-500 group-hover:opacity-100" loading="lazy" />}
          </>
        ) : (
          <div className="relative grid size-full place-items-center">
            <ProductArt icon={p.categoryIcon} name={p.name} hex={p.colors[0]?.hex} className="size-[74%] transition-transform duration-500 group-hover:scale-105" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col bg-sand/55 p-3 text-center">
        <p className="truncate text-[11px] text-muted"><T>{[p.brand, p.categoryName].filter(Boolean).join(" · ")}</T></p>
        <Link href={`/product/${p.slug}`} className="mt-0.5 line-clamp-2 min-h-[2.75em] text-sm font-semibold leading-snug hover:text-forest"><T>{p.name}</T></Link>
        {p.reviewCount > 0 && (
          <p className="mt-1 flex items-center justify-center gap-1 text-xs text-muted">
            <Star className="size-3.5 fill-amber text-amber" /> {p.rating.toFixed(1)} <span>({p.reviewCount})</span>
          </p>
        )}
        {p.colors.length > 1 && (
          <div className="mt-2 flex items-center justify-center gap-1.5">
            {p.colors.slice(0, 4).map((c) => (
              <span key={c.name} title={c.name} className="size-3.5 overflow-hidden rounded-full ring-1 ring-paper outline outline-1 outline-bark/20" style={{ background: c.hex }}>
                {c.image && <img src={c.image} alt="" className="size-full object-cover" />}
              </span>
            ))}
            {p.colors.length > 4 && <span className="text-xs text-muted">+{p.colors.length - 4}</span>}
          </div>
        )}
        <div className="mt-auto pt-2.5">
          <p className="flex flex-wrap items-baseline justify-center gap-x-2">
            <span className={cn('font-bold text-forest', ask ? 'text-sm' : 'text-base')}><T>{priceText(p.price)}</T></span>
            {off > 0 && <s className="text-xs text-muted">{taka(p.comparePrice)}</s>}
          </p>
          {ask || needsChoice ? (
            <Link href={`/product/${p.slug}`} className={buy}><T>{ask ? 'Ask for price' : 'Choose options'}</T></Link>
          ) : (
            <button disabled={sold} aria-label={tr(`${pre ? 'Pre-order' : 'Add to cart'}: ${p.name}`)} className={buy}
              onClick={() => add({ id: p.id, slug: p.slug, name: p.name, price: p.price + (p.colors[0]?.delta ?? 0), stock: p.stock, preorder: pre, picks: p.colors[0] ? { Color: p.colors[0].name } : {}, image: p.colors[0]?.image || p.images[0] || null, icon: p.categoryIcon })}>
              {sold ? <T>{'Sold out'}</T> : <><ShoppingBag className="size-3.5" /> <T>{pre ? 'Pre-order' : 'Add to cart'}</T></>}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function ProductGrid({ items, wished = [], narrow = false }: { items: Card[]; wished?: number[]; /** beside a sidebar */ narrow?: boolean }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4', !narrow && 'xl:grid-cols-5')}>
      {items.map((p, i) => <ProductCard key={p.id} p={p} wished={wished.includes(p.id)} index={i} />)}
    </div>
  );
}
