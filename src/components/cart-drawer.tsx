'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, X, Truck } from 'lucide-react';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { lineKey, picksLabel, useCart } from './cart-provider';
import { LineIcon } from './line-icon';
import { taka } from '@/lib/utils';

export function CartDrawer({ freeOver }: { freeOver: number }) {
  const tr = useT();
  const { items, open, setOpen, setQty, subtotal, toasts } = useCart();
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname, setOpen]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open, setOpen]);
  const left = freeOver - subtotal;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] bg-bark-deep/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.aside
              role="dialog" aria-label={tr("Cart")}
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="grain absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-bark/10 px-6 py-5">
                <h2 className="text-2xl font-bold text-forest"><T>Your basket</T></h2>
                <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full bg-sand" aria-label={tr("Close cart")}><X className="size-5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto px-6">
                {items.length === 0 ? (
                  <div className="py-20 text-center text-muted">
                    <div className="rings mx-auto grid size-32 place-items-center"><LineIcon name="leaf" className="size-12 text-forest" /></div>
                    <p className="mt-5 font-display text-xl text-ink"><T>Nothing here yet</T></p>
                    <Link href="/accessories" className="btn btn-ember mt-5"><T>Browse accessories</T></Link>
                  </div>
                ) : items.map((i) => (
                  <div key={lineKey(i)} className="flex gap-3 border-b border-bark/10 py-4">
                    <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-sand text-forest">
                      {i.image ? <img src={i.image} alt="" className="size-full object-cover" /> : <LineIcon name={i.icon || 'box'} className="size-9" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/product/${i.slug}`} className="line-clamp-2 text-sm font-semibold"><T>{i.name}</T></Link>
                      {picksLabel(i.picks) && <p className="text-xs text-muted">{picksLabel(i.picks)}</p>}
                      {i.preorder && <span className="chip mt-1 bg-forest/10 text-forest"><T>Pre-order</T></span>}
                      <div className="mt-2 inline-flex items-center rounded-full ring-1 ring-bark/15">
                        <button className="grid size-7 place-items-center" onClick={() => setQty(lineKey(i), i.qty - 1)} aria-label={tr("Less")}><Minus className="size-3.5" /></button>
                        <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                        <button className="grid size-7 place-items-center" onClick={() => setQty(lineKey(i), i.qty + 1)} aria-label={tr("More")}><Plus className="size-3.5" /></button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{taka(i.price * i.qty)}</p>
                      <button onClick={() => setQty(lineKey(i), 0)} className="mt-2 text-xs text-muted hover:text-ember"><T>Remove</T></button>
                    </div>
                  </div>
                ))}
              </div>
              {items.length > 0 && (
                <div className="space-y-3 border-t border-bark/10 bg-paper px-6 py-5">
                  <div className="text-xs text-muted">
                    <p className="flex items-center gap-1.5"><Truck className="size-4 text-forest" />
                      {left > 0 ? <><T>Add</T> <b className="text-ink">{taka(left)}</b> <T>more for free delivery</T></> : <span className="font-semibold text-forest"><T>Free delivery unlocked ✓</T></span>}
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
                      <div className="h-full rounded-full bg-gradient-to-r from-forest to-leaf transition-all" style={{ width: `${Math.min(100, (subtotal / freeOver) * 100)}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between text-lg font-bold"><span><T>Subtotal</T></span><span>{taka(subtotal)}</span></div>
                  <Link href="/checkout" className="btn btn-ember w-full"><T>Checkout</T></Link>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] grid -translate-x-1/2 gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
              className="flex items-center gap-2.5 rounded-full bg-forest-deep px-5 py-3 text-sm font-medium text-cream shadow-lift">
              <span className={t.tone === 'err' ? 'size-2 rounded-full bg-red-400' : 'size-2 rounded-full bg-amber'} /><T>{t.text}</T>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
