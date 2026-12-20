'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useInView } from 'motion/react';
import {
  Bookmark, Check, Copy, CreditCard, GitCompareArrows, Minus, Plus, Share2, ShieldCheck, ShoppingBag, Star, Truck, Wrench,
} from 'lucide-react';
import { useCart, rememberView, type Picks } from '@/components/cart-provider';
import { Countdown } from '@/components/landing';
import { toggleWishlist } from '@/app/actions/wishlist';
import { cn, discount, pointsFor, priceText, SHOP, taka } from '@/lib/utils';
import type { OptionGroup, Swatch } from '@/lib/db/schema';
import { ProductArt } from '@/components/product-art';
import { Gallery } from './gallery';

export type DetailProduct = {
  id: number; slug: string; name: string; price: number; comparePrice: number | null; stock: number; sku: string | null;
  images: string[]; colors: Swatch[]; options: OptionGroup[]; keyFeatures: string[]; isNew: boolean; preorder: boolean; preorderNote: string | null;
  brand: string | null; warranty: number | null; categoryName: string | null; icon: string;
};
type Delivery = { district: string; inside: number; outside: number; freeOver: number };


export function ProductDetail({ p, rating, wished, offer, delivery }: {
  p: DetailProduct; rating: { avg: number; count: number }; wished: boolean;
  offer: { title: string; slug: string; endsAt: string } | null; delivery: Delivery;
}) {
  const tr = useT();
  const { add, setOpen, toast, compare, toggleCompare } = useCart();
  const router = useRouter();
  const [color, setColor] = useState(p.colors[0]?.name ?? null);
  const [opts, setOpts] = useState<Record<string, string>>(() => Object.fromEntries(p.options.map((o) => [o.name, o.values[0]?.label ?? ''])));
  const [qty, setQty] = useState(1);
  const [pay, setPay] = useState<'cash' | 'emi'>('cash');
  const [fav, setFav] = useState(wished);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const buyRef = useRef<HTMLDivElement>(null);
  const buyVisible = useInView(buyRef, { margin: '0px 0px -40px 0px' });
  const [scrolled, setScrolled] = useState(false);

  // gallery = product photos + any colour photos, without duplicates
  const gallery = [...new Set([...p.images, ...p.colors.map((c) => c.image).filter(Boolean) as string[]])];
  const [active, setActive] = useState(0);

  useEffect(() => rememberView(p.id), [p.id]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 500);
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  const swatch = p.colors.find((c) => c.name === color);
  const delta = (swatch?.delta ?? 0) + p.options.reduce((s, o) => s + (o.values.find((v) => v.label === opts[o.name])?.delta ?? 0), 0);
  const price = Math.max(0, p.price + delta);
  const compareAt = p.comparePrice ? p.comparePrice + delta : null;
  const off = discount(price, compareAt);
  const pre = p.preorder && p.stock <= 0;
  const sold = p.stock <= 0 && !p.preorder;
  const ask = p.price <= 0; // price not set yet: show, but can't buy
  const max = pre ? 10 : Math.min(20, p.stock);
  const emi = Math.ceil((compareAt ?? price) / 12);
  const comparing = compare.includes(p.id);
  const picks: Picks = { ...(color ? { Color: color } : {}), ...opts };

  const pickColor = (c: Swatch) => {
    setColor(c.name);
    if (c.image) { const i = gallery.indexOf(c.image); if (i >= 0) setActive(i); }
  };
  const item = { id: p.id, slug: p.slug, name: p.name, price, stock: p.stock, preorder: pre, picks, image: swatch?.image || p.images[0] || null, icon: p.icon };
  const addToCart = () => add(item, qty);
  const buyNow = () => { add(item, qty, true); setOpen(false); router.push(pay === 'emi' ? '/checkout?pay=online' : '/checkout'); };
  const heart = () => start(async () => {
    const r = await toggleWishlist(p.id);
    if (r.auth) return router.push(`/account/login?next=/product/${p.slug}`);
    if (r.ok) { setFav(!!r.wished); toast(r.wished ? 'Saved to your list' : 'Removed from your list'); }
  });
  const share = (to: 'whatsapp' | 'facebook' | 'copy') => {
    const url = location.href;
    if (to === 'copy') { navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }); return; }
    const href = to === 'whatsapp' ? `https://wa.me/?text=${encodeURIComponent(`${p.name} ${url}`)}` : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    window.open(href, '_blank', 'noopener,noreferrer');
  };

  const badges = (
    <>
      {off > 0 && <span className="chip bg-red-600 text-white"><T>Sale −</T>{off}%</span>}
      {p.preorder && <span className="chip bg-forest text-cream"><T>Pre-Order</T></span>}
      {p.isNew && <span className="chip bg-amber text-bark"><T>NEW</T></span>}
    </>
  );

  return (
    <>
      {/* share / save / compare bar */}
      <div className="mx-auto mt-3.5 max-w-7xl px-4 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-paper px-4 py-1.5 shadow-soft">
          <div className="flex items-center gap-1 text-sm">
            <span className="mr-1 flex items-center gap-1.5 font-semibold"><Share2 className="size-4" /> <T>Share:</T></span>
            <button onClick={() => share('facebook')} className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#1877f2] hover:bg-sand" aria-label={tr("Share on Facebook")}><T>Facebook</T></button>
            <button onClick={() => share('whatsapp')} className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#128c4a] hover:bg-sand" aria-label={tr("Share on WhatsApp")}><T>WhatsApp</T></button>
            <button onClick={() => share('copy')} className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-muted hover:bg-sand" aria-label={tr("Copy link")}>
              {copied ? <><Check className="size-3.5 text-forest" /> <T>Copied</T></> : <><Copy className="size-3.5" /> <T>Link</T></>}
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={heart} disabled={pending} aria-pressed={fav} className={cn('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold hover:bg-sand', fav && 'text-ember')}>
              <Bookmark className={cn('size-4', fav && 'fill-ember')} /> <T>{fav ? 'Saved' : 'Save'}</T>
            </button>
            <button onClick={() => toggleCompare(p.id, p.name)} aria-pressed={comparing} className={cn('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold hover:bg-sand', comparing && 'text-forest')}>
              <GitCompareArrows className="size-4" /> <T>{comparing ? 'In compare' : 'Add to compare'}</T>
            </button>
          </div>
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl gap-3.5 px-4 pb-8 pt-3.5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-6">
        <div className="rounded-lg bg-paper p-4 shadow-soft"><div className="lg:sticky lg:top-20">
          <Gallery images={gallery} name={p.name} icon={p.icon} hex={swatch?.hex} active={Math.min(active, Math.max(0, gallery.length - 1))} onActive={setActive} badges={badges} />
        </div></div>

        <div className="rounded-lg bg-paper p-5 shadow-soft md:p-6">
          <p className="eyebrow"><T>{[p.brand, p.categoryName].filter(Boolean).join(' · ')}</T></p>
          <h1 className="mt-1.5 text-2xl font-medium leading-tight md:text-[27px]"><T>{p.name}</T></h1>
          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm">
            <span className="flex">{[1, 2, 3, 4, 5].map((s) => <Star key={s} className={cn('size-4', s <= Math.round(rating.avg) ? 'fill-amber text-amber' : 'text-bark/25')} />)}</span>
            <span className="text-muted"><T>{rating.count ? `${rating.avg.toFixed(1)} · ${rating.count} review${rating.count > 1 ? 's' : ''}` : 'No reviews yet'}</T></span>
          </a>

          {!ask && (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
              <b className="text-3xl text-forest"><T>{priceText(price)}</T></b>
              {off > 0 && <><s className="text-muted">{taka(compareAt)}</s><span className="chip bg-red-600/10 text-red-700"><T>You save</T> {taka((compareAt ?? price) - price)}</span></>}
            </p>
          )}

          {/* info chips */}
          <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
            <span className="rounded-full bg-sand/70 px-3 py-1"><T>Status:</T> <b className={sold ? 'text-red-700' : pre ? 'text-forest' : 'text-forest'}><T>{sold ? 'Out of stock' : pre ? 'Pre-order' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</T></b></span>
            {p.sku && <span className="rounded-full bg-sand/70 px-3 py-1"><T>Product code:</T> <b><T>{p.sku}</T></b></span>}
            {p.brand && <span className="rounded-full bg-sand/70 px-3 py-1"><T>Brand:</T> <b><T>{p.brand}</T></b></span>}
          </div>

          {p.keyFeatures.length > 0 && (
            <div className="mt-6">
              <h2 className="font-sans text-base font-semibold"><T>Key features</T></h2>
              <ul className="mt-2 space-y-1.5 text-sm text-bark/85">
                {p.keyFeatures.map((f) => <li key={f} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-ember" /><T>{f}</T></li>)}
              </ul>
              <a href="#specification" className="mt-2 inline-block border-b-2 border-ember text-sm font-semibold text-ember"><T>View more info</T></a>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {!ask && (
              <span className="flex items-center gap-3 rounded-xl bg-ember/10 px-3 py-2">
                <span className="grid size-7 place-items-center rounded-full bg-ember text-white"><Star className="size-4 fill-white" /></span>
                <span><b className="text-base text-ink">{pointsFor(price)}</b> <span className="text-sm"><T>Forest points</T></span></span>
              </span>
            )}
            {offer && (
              <div>
                <Link href={`/offers/${offer.slug}`} className="text-sm font-semibold hover:text-ember"><T>{offer.title}</T> <T>ends in</T></Link>
                <div className="mt-1.5"><Countdown to={offer.endsAt} /></div>
              </div>
            )}
          </div>

          {/* colour + options */}
          {p.colors.length > 0 && (
            <div className="mt-6">
              <p className="text-sm"><span className="text-muted"><T>Color:</T></span> <b><T>{color}</T></b></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.colors.map((c) => (
                  <button key={c.name} onClick={() => pickColor(c)} aria-label={c.name} title={c.name} aria-pressed={color === c.name}
                    className={cn('size-9 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-paper transition', color === c.name ? 'ring-ember' : 'ring-bark/15 hover:ring-bark/40')}
                    style={{ background: `radial-gradient(circle at 35% 30%, #ffffff77, ${c.hex} 55%)` }}>
                    {c.image && <img src={c.image} alt="" className="size-full object-cover" />}
                  </button>
                ))}
              </div>
            </div>
          )}
          {p.options.map((o) => (
            <label key={o.name} className="mt-5 block text-sm">
              <span className="text-muted"><T>{o.name}</T>:</span> <b><T>{opts[o.name]}</T></b>
              <select value={opts[o.name]} onChange={(e) => setOpts((x) => ({ ...x, [o.name]: e.target.value }))} className="field mt-2">
                {o.values.map((v) => <option key={v.label} value={v.label}>{tr(v.label)}{tr(v.delta ? ` (${v.delta > 0 ? '+' : '−'}${taka(Math.abs(v.delta))})` : '')}</option>)}
              </select>
            </label>
          ))}

          {ask ? (
            <div className="mt-7 rounded-3xl border border-ember/30 bg-ember/5 p-5">
              <p className="font-display text-xl font-bold"><T>Price coming soon</T></p>
              <p className="bangla mt-1 text-[13.5px] text-bark/80"><T>The price of this product will be added soon. Call or WhatsApp us to know it now.</T></p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={`tel:${SHOP.phone.replace(/[^\d+]/g, '')}`} className="btn btn-forest h-11"><T>Call</T> {SHOP.phone}</a>
                {SHOP.whatsapp && <a href={`https://wa.me/${SHOP.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Price of ${p.name}?`)}`} target="_blank" rel="noopener noreferrer" className="btn h-11 bg-[#25d366] text-white"><T>Ask on WhatsApp</T></a>}
              </div>
            </div>
          ) : (<>
          {/* payment options */}
          <h2 className="mt-7 font-sans text-base font-semibold"><T>Payment options</T></h2>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <PayCard on={pay === 'cash'} onClick={() => setPay('cash')}>
              <b className="text-lg">{taka(price)}</b>{off > 0 && <s className="ml-2 text-sm text-muted">{taka(compareAt)}</s>}
              <span className="block text-sm"><T>Cash / online price</T></span>
              <span className="block text-xs text-muted"><T>Cash on delivery, bKash, Nagad or card</T></span>
            </PayCard>
            {price >= 5000 && (
              <PayCard on={pay === 'emi'} onClick={() => setPay('emi')}>
                <b className="text-lg">{taka(emi)}<span className="text-base"><T>/month</T></span></b>
                <span className="block text-sm"><T>Regular price:</T> {taka(compareAt ?? price)}</span>
                <Link href="/info/emi" onClick={(e) => e.stopPropagation()} className="block text-xs text-muted underline"><T>EMI up to 12 months on credit cards*</T></Link>
              </PayCard>
            )}
          </div>

          <div ref={buyRef} className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex h-11 items-center rounded-full bg-paper ring-1 ring-bark/15">
              <button className="grid size-11 place-items-center" onClick={() => setQty(Math.max(1, qty - 1))} aria-label={tr("Less")} disabled={sold}><Minus className="size-4" /></button>
              <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
              <button className="grid size-11 place-items-center" onClick={() => setQty(Math.min(max, qty + 1))} aria-label={tr("More")} disabled={sold}><Plus className="size-4" /></button>
            </div>
            <button className="btn btn-forest h-11 flex-1" disabled={sold} onClick={buyNow}><T>{pre ? 'Pre-order now' : 'Buy now'}</T></button>
            <button className="btn btn-ember h-11 flex-1" disabled={sold} onClick={addToCart}><ShoppingBag className="size-4" /> <T>Add to cart</T></button>
          </div>
          {sold && <p className="mt-3 text-sm text-red-700"><T>Out of stock right now. Save it and we’ll show it in your list when it’s back.</T></p>}
          </>)}

          {/* delivery info (Bangla, like local shops) */}
          <ul className="bangla mt-6 space-y-2 rounded-lg bg-cream p-4 text-[13.5px] leading-relaxed">
            <li>• <b><T>Delivery time:</T></b> <T>{`1–2 days inside ${delivery.district} (${taka(delivery.inside)}), 3–5 days outside (${taka(delivery.outside)}). Free delivery on orders over ${taka(delivery.freeOver)}.`}</T></li>
            {p.preorder && <li>• <b><T>Pre-order:</T></b> <T>{p.preorderNote || 'Pre-order items arrive in 15–20 days.'}</T></li>}
            <li>• <b><T>Cash on delivery:</T></b> <T>Pay when the product is in your hands.</T></li>
            <li>• <b><T>7-day replacement:</T></b> <T>If there is a problem, tell us with an unboxing video.</T></li>
            <li>• <b><T>Warranty:</T></b> <T>{p.warranty ? `${p.warranty} months, claimed at the shop or by home pickup.` : 'Brand warranty, claimed at the shop or by home pickup.'}</T></li>
          </ul>
          <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <li className="flex gap-2"><ShieldCheck className="size-5 shrink-0 text-forest" /><span><b className="block"><T>Genuine</T></b><span className="text-xs text-muted"><T>With warranty</T></span></span></li>
            <li className="flex gap-2"><Truck className="size-5 shrink-0 text-forest" /><span><b className="block"><T>64 districts</T></b><span className="text-xs text-muted"><T>Cash on delivery</T></span></span></li>
            <li className="flex gap-2"><Wrench className="size-5 shrink-0 text-forest" /><span><b className="block"><T>Home pickup</T></b><span className="text-xs text-muted"><T>For repairs</T></span></span></li>
          </ul>
        </div>
      </section>

      {/* sticky add-to-cart bar */}
      <AnimatePresence>
        {!buyVisible && scrolled && !ask && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-bark/10 bg-paper/95 shadow-[0_-12px_30px_-20px_rgb(43_26_16/.5)] backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 pr-24 lg:px-6 lg:pr-24">
              <span className="hidden size-12 shrink-0 overflow-hidden rounded-full bg-sand sm:block">
                {gallery[0] ? <img src={swatch?.image || gallery[0]} alt="" className="size-full object-cover" /> : <ProductArt icon={p.icon} name={p.name} hex={swatch?.hex} shadow={false} className="size-full p-1.5" />}
              </span>
              <span className="hidden min-w-0 flex-1 md:block">
                <b className="line-clamp-1 text-sm"><T>{p.name}</T></b>
                <span className="text-xs text-muted"><T>{Object.values(picks).join(' / ')}</T><T>{Object.keys(picks).length ? ' · ' : ''}</T>{taka(price)}</span>
              </span>
              <div className="flex h-11 items-center rounded-full bg-cream ring-1 ring-bark/15">
                <button className="grid size-10 place-items-center" onClick={() => setQty(Math.max(1, qty - 1))} aria-label={tr("Less")}><Minus className="size-4" /></button>
                <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                <button className="grid size-10 place-items-center" onClick={() => setQty(Math.min(max, qty + 1))} aria-label={tr("More")}><Plus className="size-4" /></button>
              </div>
              <button className="btn btn-forest h-11 flex-1 md:flex-none md:px-10" disabled={sold} onClick={buyNow}><T>{pre ? 'Pre-order' : 'Buy now'}</T> · {taka(price * qty)}</button>
              <button className="btn btn-ember hidden h-11 sm:inline-flex" disabled={sold} onClick={addToCart} aria-label={tr("Add to cart")}><ShoppingBag className="size-4" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function PayCard({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={cn('flex gap-3 rounded-2xl border-2 p-4 text-left transition', on ? 'border-forest bg-forest/5' : 'border-bark/10 bg-paper hover:border-bark/30')}>
      <span className={cn('mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2', on ? 'border-forest' : 'border-bark/30')}>
        {on && <span className="size-2.5 rounded-full bg-forest" />}
      </span>
      <span className="min-w-0">{children}</span>
      <CreditCard className="ml-auto hidden size-5 shrink-0 text-muted sm:block" />
    </button>
  );
}
