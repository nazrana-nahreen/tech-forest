'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Banknote, CreditCard, Minus, Plus, Store, Truck, Lock } from 'lucide-react';
import { lineKey, picksLabel, useCart } from '@/components/cart-provider';
import { LineIcon } from '@/components/line-icon';
import { placeOrder } from '@/app/actions/orders';
import { DISTRICTS, cn, taka } from '@/lib/utils';

type Addr = { id: number; label: string; name: string; phone: string; address: string; district: string };

export function CheckoutForm({ defaults, addresses, online, preferOnline, delivery: info }: {
  defaults: { name: string; email: string; phone: string; district: string }; addresses: Addr[]; online: boolean; preferOnline: boolean;
  delivery: { district: string; inside: number; outside: number; freeOver: number };
}) {
  const tr = useT();
  const { items, subtotal, setQty, clear } = useCart();
  const router = useRouter();
  const [delivery, setDelivery] = useState<'delivery' | 'pickup'>('delivery');
  const [pay, setPay] = useState<'cod' | 'online'>(preferOnline && online ? 'online' : 'cod');
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  const first = addresses[0];
  const [form, setForm] = useState({
    name: first?.name ?? defaults.name, phone: first?.phone ?? defaults.phone, email: defaults.email,
    address: first?.address ?? '', district: first?.district ?? defaults.district,
  });
  const [picked, setPicked] = useState<number | null>(first?.id ?? null);
  const f = (k: keyof typeof form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((x) => ({ ...x, [k]: e.target.value })) });
  const inside = form.district.toLowerCase() === info.district.toLowerCase();
  const fee = inside ? info.inside : info.outside;
  const freeOver = info.freeOver;
  const shipping = delivery === 'pickup' || subtotal >= freeOver ? 0 : fee;

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rings mx-auto grid size-32 place-items-center"><LineIcon name="leaf" className="size-12 text-forest" /></div>
        <h2 className="mt-6 text-3xl font-bold text-forest"><T>Your basket is empty</T></h2>
        <p className="mt-2 text-muted"><T>Find something you love first.</T></p>
        <Link href="/accessories" className="btn btn-ember mt-6"><T>Browse accessories</T></Link>
      </div>
    );
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await placeOrder({
        ...form, city: form.district, notes: fd.get('notes') || undefined, delivery, paymentMethod: pay,
        items: items.map((i) => ({ id: i.id, qty: i.qty, picks: i.picks ?? {} })),
      });
      if (!r.ok) {
        setError(r.error);
        r.stock?.forEach((s) => items.filter((i) => i.id === s.id).forEach((i) => setQty(lineKey(i), Math.min(i.qty, s.stock))));
        return;
      }
      clear();
      if (r.redirect.startsWith('http')) window.location.href = r.redirect;
      else router.push(r.redirect);
    });
  };

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_420px] lg:px-6">
      <div className="space-y-6">
        <fieldset className="card space-y-4 p-5">
          <legend className="sr-only"><T>Contact</T></legend>
          <h2 className="text-2xl font-bold text-forest"><T>1 · Your details</T></h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label sm:col-span-2"><T>Full name</T><input required {...f('name')} autoComplete="name" className="field" /></label>
            <label className="label"><T>Mobile number</T><input required {...f('phone')} inputMode="tel" placeholder={tr("01XXXXXXXXX")} autoComplete="tel" className="field" /></label>
            <label className="label"><T>Email</T> <span className="text-[11px]"><T>(optional, for the receipt)</T></span><input type="email" {...f('email')} autoComplete="email" className="field" /></label>
          </div>
        </fieldset>

        <fieldset className="card space-y-4 p-5">
          <h2 className="text-2xl font-bold text-forest"><T>2 · Delivery</T></h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {([['delivery', Truck, 'Home delivery', subtotal >= freeOver ? 'Free' : `${taka(info.inside)} in ${info.district} · ${taka(info.outside)} elsewhere`], ['pickup', Store, 'Pick up at shop', 'Free · ready same day']] as const).map(([v, I, t, s]) => (
              <button type="button" key={v} onClick={() => setDelivery(v)} aria-pressed={delivery === v}
                className={cn('flex items-center gap-3 rounded-2xl p-4 text-left ring-2 transition', delivery === v ? 'bg-forest/5 ring-forest' : 'ring-bark/10 hover:ring-bark/30')}>
                <I className="size-6 text-forest" /><span><b className="block"><T>{t}</T></b><span className="text-xs text-muted"><T>{s}</T></span></span>
              </button>
            ))}
          </div>
          {delivery === 'delivery' && (
            <>
              {addresses.length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {addresses.map((a) => (
                    <button type="button" key={a.id} aria-pressed={picked === a.id}
                      onClick={() => { setPicked(a.id); setForm((x) => ({ ...x, name: a.name, phone: a.phone, address: a.address, district: a.district })); }}
                      className={cn('rounded-2xl p-3 text-left text-sm ring-2 transition', picked === a.id ? 'bg-forest/5 ring-forest' : 'ring-bark/10 hover:ring-bark/30')}>
                      <b className="block"><T>{a.label}</T> · <T>{a.name}</T></b><span className="line-clamp-1 text-xs text-muted">{a.address}, {a.district}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                <label className="label"><T>Address</T><input required minLength={5} {...f('address')} onInput={() => setPicked(null)} autoComplete="street-address" placeholder={tr("House, road, area")} className="field" /></label>
                <label className="label"><T>District</T>
                  <select required {...f('district')} className="field">
                    <option value="">{tr("Choose…")}</option>{DISTRICTS.map((d) => <option key={d} value={d}>{tr(d)}</option>)}
                  </select>
                </label>
              </div>
              {form.district && <p className="text-xs text-muted"><T>Delivery to</T> {form.district}: <b className="text-ink"><T>{subtotal >= freeOver ? 'Free' : taka(fee)}</T></b> · <T>{inside ? '1–2 days' : '3–5 days'}</T></p>}
            </>
          )}
          <label className="label"><T>Order note (optional)</T><textarea name="notes" maxLength={500} className="field !min-h-20" placeholder={tr("Landmark, preferred time…")} /></label>
        </fieldset>

        <fieldset className="card space-y-4 p-5">
          <h2 className="text-2xl font-bold text-forest"><T>3 · Payment</T></h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => setPay('cod')} aria-pressed={pay === 'cod'}
              className={cn('flex items-center gap-3 rounded-2xl p-4 text-left ring-2 transition', pay === 'cod' ? 'bg-forest/5 ring-forest' : 'ring-bark/10 hover:ring-bark/30')}>
              <Banknote className="size-6 text-forest" /><span><b className="block"><T>Cash on delivery</T></b><span className="text-xs text-muted"><T>Pay when you receive it</T></span></span>
            </button>
            <button type="button" onClick={() => online && setPay('online')} aria-pressed={pay === 'online'} disabled={!online}
              className={cn('flex items-center gap-3 rounded-2xl p-4 text-left ring-2 transition disabled:opacity-60', pay === 'online' ? 'bg-forest/5 ring-forest' : 'ring-bark/10 hover:ring-bark/30')}>
              <CreditCard className="size-6 text-forest" />
              <span><b className="block"><T>bKash · Nagad · Card</T></b><span className="text-xs text-muted"><T>{online ? 'Secure payment via SSLCommerz' : 'Coming soon'}</T></span></span>
            </button>
          </div>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="card p-5">
          <h2 className="text-2xl font-bold text-forest"><T>Order summary</T></h2>
          <ul className="mt-4 divide-y divide-bark/10">
            {items.map((i) => (
              <li key={lineKey(i)} className="flex gap-3 py-3">
                <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-sand text-forest">
                  {i.image ? <img src={i.image} alt="" className="size-full object-cover" /> : <LineIcon name={i.icon || 'box'} className="size-8" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-sm font-semibold"><T>{i.name}</T></span>
                  {picksLabel(i.picks) && <span className="block text-xs text-muted">{picksLabel(i.picks)}</span>}
                  {i.preorder && <span className="chip bg-forest/10 text-forest"><T>Pre-order</T></span>}
                  <span className="mt-1 inline-flex items-center rounded-full ring-1 ring-bark/15">
                    <button type="button" className="grid size-6 place-items-center" onClick={() => setQty(lineKey(i), i.qty - 1)} aria-label={tr("Less")}><Minus className="size-3" /></button>
                    <span className="w-5 text-center text-xs font-semibold">{i.qty}</span>
                    <button type="button" className="grid size-6 place-items-center" onClick={() => setQty(lineKey(i), i.qty + 1)} aria-label={tr("More")}><Plus className="size-3" /></button>
                  </span>
                </span>
                <span className="text-sm font-semibold">{taka(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-bark/10 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted"><T>Subtotal</T></dt><dd>{taka(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted"><T>Delivery</T></dt><dd><T>{shipping ? taka(shipping) : 'Free'}</T></dd></div>
            <div className="flex justify-between border-t border-bark/10 pt-3 text-lg font-bold"><dt><T>Total</T></dt><dd className="text-forest">{taka(subtotal + shipping)}</dd></div>
          </dl>
          {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert"><T>{error}</T></p>}
          <button className="btn btn-ember mt-5 h-13 w-full text-base" disabled={pending}>
            <Lock className="size-4" /> <T>{pending ? 'Placing order…' : pay === 'online' ? `Pay ${taka(subtotal + shipping)}` : 'Place order'}</T>
          </button>
          <p className="mt-3 text-center text-xs text-muted"><T>Prices and stock are confirmed when you place the order.</T></p>
        </div>
      </aside>
    </form>
  );
}
