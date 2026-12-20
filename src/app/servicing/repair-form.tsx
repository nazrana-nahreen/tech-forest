'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Store, Truck } from 'lucide-react';
import { bookRepair, type ReqState } from '@/app/actions/requests';
import { DEVICES, DISTRICTS, PICKUP_SLOTS, cn, taka } from '@/lib/utils';

type Svc = { id: number; device: string; name: string; priceFrom: number };

export function RepairForm({ services, device: d0, serviceId, defaults, pickup: p0, orderCode, pickupFee }: {
  services: Svc[]; device: string; serviceId?: number; defaults: { name: string; email: string; phone: string; district: string };
  pickup: boolean; orderCode?: string; pickupFee: number;
}) {
  const tr = useT();
  const [state, action, pending] = useActionState<ReqState, FormData>(bookRepair, null);
  const [device, setDevice] = useState(d0);
  const [dropoff, setDropoff] = useState<'walk-in' | 'home-pickup'>(p0 ? 'home-pickup' : 'walk-in');
  const today = new Date().toISOString().slice(0, 10);

  if (state?.ok) {
    return (
      <div className="card grid place-items-center p-10 text-center">
        <CheckCircle2 className="size-11 text-forest" />
        <h3 className="mt-4 text-3xl font-bold text-forest"><T>Repair booked!</T></h3>
        <p className="mt-2 text-muted"><T>Your tracking code</T></p>
        <p className="mt-1 rounded-2xl bg-sand px-5 py-2 font-display text-3xl font-bold tracking-wider text-ember">{state.code}</p>
        <p className="mt-4 max-w-sm text-sm text-muted"><T>{dropoff === 'home-pickup' ? 'Our team will call you before the pickup. The van collects the device in your chosen slot.' : 'Bring the device to the shop.'}</T> <T>Use this code with your mobile number on the Track page.</T></p>
        <Link href={`/track?type=repair&code=${state.code}`} className="btn btn-forest mt-6"><T>Track this repair</T></Link>
      </div>
    );
  }

  return (
    <form action={action} className="card space-y-4 p-5">
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={tr("Device")}>
        {DEVICES.map((x) => (
          <label key={x.id} className={cn('cursor-pointer rounded-2xl py-2.5 text-center text-sm font-semibold ring-2 transition', device === x.id ? 'bg-forest text-cream ring-forest' : 'ring-bark/10 hover:ring-bark/30')}>
            <input type="radio" name="device" value={x.id} checked={device === x.id} onChange={() => setDevice(x.id)} className="sr-only" /><T>{x.name}</T>
          </label>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label"><T>Brand</T><input name="brand" required maxLength={40} placeholder={tr(device === 'mobile' ? 'Samsung, Xiaomi, iPhone…' : 'HP, Lenovo, Asus…')} className="field" /></label>
        <label className="label"><T>Model</T><input name="model" required maxLength={60} placeholder={tr("e.g. Galaxy A54")} className="field" /></label>
      </div>
      <label className="label"><T>Service needed</T>
        <select name="serviceId" defaultValue={serviceId ?? ''} className="field">
          <option value="">{tr("Not sure — please diagnose")}</option>
          {services.filter((s) => s.device === device).map((s) => <option key={s.id} value={s.id}>{tr(s.name)} {tr("(from")} {taka(s.priceFrom)})</option>)}
        </select>
      </label>
      <label className="label"><T>What’s the problem?</T><textarea name="issue" required minLength={10} maxLength={1000} placeholder={tr("e.g. Screen cracked after a fall, touch not working on the left side")} className="field" /></label>
      <input type="hidden" name="dropoff" value={dropoff} />
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={tr("How we get the device")}>
        {([['walk-in', Store, 'I’ll bring it to the shop', 'Free diagnosis at the counter'], ['home-pickup', Truck, 'Home pickup & delivery', `We collect & return it · ${taka(pickupFee)} (free on warranty)`]] as const).map(([v, I, t, sub]) => (
          <button type="button" role="radio" aria-checked={dropoff === v} key={v} onClick={() => setDropoff(v)}
            className={cn('flex items-center gap-3 rounded-2xl p-4 text-left ring-2 transition', dropoff === v ? 'bg-forest/5 ring-forest' : 'ring-bark/10 hover:ring-bark/30')}>
            <I className={cn('size-7 shrink-0', dropoff === v ? 'text-ember' : 'text-forest')} /><span><b className="block text-sm"><T>{t}</T></b><span className="text-xs text-muted"><T>{sub}</T></span></span>
          </button>
        ))}
      </div>
      <AnimatePresence initial={false}>
        {dropoff === 'home-pickup' && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-4 rounded-2xl bg-sand/50 p-4 sm:grid-cols-2">
              <label className="label sm:col-span-2"><T>Pickup address</T><input name="pickupAddress" required minLength={5} maxLength={300} placeholder={tr("House, road, area, landmark")} className="field" /></label>
              <label className="label"><T>District</T>
                <select name="pickupDistrict" required defaultValue={defaults.district} className="field"><option value="">{tr("Choose…")}</option>{DISTRICTS.map((d) => <option key={d} value={d}>{tr(d)}</option>)}</select>
              </label>
              <label className="label"><T>Pickup date</T><input type="date" name="preferredDate" required min={today} className="field" /></label>
              <label className="label sm:col-span-2"><T>Time slot</T>
                <select name="pickupSlot" required className="field"><option value="">{tr("Choose…")}</option>{PICKUP_SLOTS.map((s) => <option key={s} value={s}>{tr(s)}</option>)}</select>
              </label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {dropoff === 'walk-in' && <label className="label"><T>Preferred date (optional)</T><input type="date" name="preferredDate" min={today} className="field" /></label>}
      <label className="label"><T>Bought from us? Order code (optional)</T><input name="orderCode" defaultValue={orderCode} maxLength={20} placeholder={tr("TF-XXXXXXXX")} className="field uppercase" /></label>
      <div className="grid gap-4 border-t border-bark/10 pt-4 sm:grid-cols-3">
        <label className="label"><T>Your name</T><input name="name" required defaultValue={defaults.name} autoComplete="name" className="field" /></label>
        <label className="label"><T>Mobile</T><input name="phone" required defaultValue={defaults.phone} inputMode="tel" placeholder={tr("01XXXXXXXXX")} className="field" /></label>
        <label className="label"><T>Email (optional)</T><input name="email" type="email" defaultValue={defaults.email} className="field" /></label>
      </div>
      {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert"><T>{state.error}</T></p>}
      <button className="btn btn-ember w-full" disabled={pending}><T>{pending ? 'Booking…' : dropoff === 'home-pickup' ? 'Book home pickup' : 'Book repair'}</T></button>
    </form>
  );
}
