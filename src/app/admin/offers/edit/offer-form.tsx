'use client';
import { useActionState, useState } from 'react';
import { saveOffer, type AdminState } from '@/app/actions/admin';
import { OfferPoster } from '@/components/offer-poster';
import { cn } from '@/lib/utils';

type O = { id?: number; title: string; summary: string; body: string; theme: string; outlet: string; terms: string; productIds: number[]; startsAt: string; endsAt: string; active: boolean; banner: string };

export function OfferForm({ o, products }: { o: O; products: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveOffer, null);
  const [v, setV] = useState({ title: o.title, summary: o.summary, theme: o.theme, banner: o.banner, startsAt: o.startsAt, endsAt: o.endsAt });
  const [picked, setPicked] = useState<number[]>(o.productIds);
  const [q, setQ] = useState('');
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((x) => ({ ...x, [k]: e.target.value }));
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      {o.id && <input type="hidden" name="id" value={o.id} />}
      <input type="hidden" name="keepBanner" value={v.banner} />
      <input type="hidden" name="productIds" value={picked.join(',')} />
      <div className="card space-y-4 p-6">
        <label className="label">Title<input name="title" required value={v.title} onChange={set('title')} className="field" /></label>
        <label className="label">Short summary (cards)<input name="summary" value={v.summary} onChange={set('summary')} maxLength={300} className="field" /></label>
        <label className="label">Details — paragraphs separated by a blank line (Bangla OK)<textarea name="body" defaultValue={o.body} className="field !min-h-40" /></label>
        <label className="label">Terms — one per line<textarea name="terms" defaultValue={o.terms} className="field !min-h-24" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="label">Starts<input type="datetime-local" name="startsAt" required value={v.startsAt} onChange={set('startsAt')} className="field" /></label>
          <label className="label">Ends<input type="datetime-local" name="endsAt" required value={v.endsAt} onChange={set('endsAt')} className="field" /></label>
          <label className="label">Outlet<input name="outlet" defaultValue={o.outlet} className="field" /></label>
          <label className="label">Poster colours (when no banner)
            <select name="theme" value={v.theme} onChange={set('theme')} className="field"><option value="forest">Forest green</option><option value="ember">Ember orange</option><option value="bark">Bark brown</option></select>
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={o.active} className="size-4" /> Active (visible on the site)</label>
        <div>
          <p className="label">Products in this offer ({picked.length})</p>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="field mt-1" />
          <div className="mt-2 max-h-64 space-y-1 overflow-y-auto rounded-xl bg-sand/40 p-2">
            {products.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase())).map((p) => (
              <label key={p.id} className={cn('flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm', picked.includes(p.id) && 'bg-forest/10')}>
                <input type="checkbox" checked={picked.includes(p.id)} onChange={() => setPicked((a) => (a.includes(p.id) ? a.filter((x) => x !== p.id) : [...a, p.id]))} />{p.name}
              </label>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <div className="card space-y-3 p-6">
          <h2 className="text-lg font-bold text-forest">Banner</h2>
          <OfferPoster offer={{ title: v.title || 'Offer title', summary: v.summary, banner: v.banner || null, theme: v.theme, startsAt: new Date(v.startsAt), endsAt: new Date(v.endsAt) }} className="aspect-square" />
          <input type="file" name="banner" accept="image/jpeg,image/png,image/webp" className="text-xs file:mr-3 file:rounded-full file:border-0 file:bg-sand file:px-3 file:py-1.5 file:font-semibold" />
          {v.banner && <button type="button" onClick={() => setV((x) => ({ ...x, banner: '' }))} className="text-xs font-semibold text-red-700">Remove banner (use generated poster)</button>}
          <p className="text-[11px] text-muted">Square image works best (1080×1080). Without a banner a poster is generated from the title.</p>
        </div>
        {state?.error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <button className="btn btn-ember w-full" disabled={pending}>{pending ? 'Saving…' : 'Save offer'}</button>
      </div>
    </form>
  );
}
