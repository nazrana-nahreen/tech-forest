'use client';
import { T, useT } from '@/components/lang';
import { useActionState, useState } from 'react';
import { track } from '@/app/actions/requests';
import { StatusTimeline } from '@/components/status-timeline';
import { ORDER_FLOW, PROJECT_FLOW, cn, fmtDate, repairFlow, taka } from '@/lib/utils';

const TYPES = [
  { id: 'order', label: 'Order', prefix: 'TF-' },
  { id: 'repair', label: 'Repair', prefix: 'RP-' },
  { id: 'project', label: 'Project', prefix: 'PJ-' },
];

export function TrackForm({ type: t0, code }: { type: string; code: string }) {
  const tr = useT();
  const [type, setType] = useState(t0);
  const [state, action, pending] = useActionState(track, null);
  const r = state?.result;
  const prefix = TYPES.find((t) => t.id === type)!.prefix;

  return (
    <div className="mx-auto max-w-3xl px-4 py-9">
      <form action={action} className="card space-y-4 p-5">
        <div className="grid grid-cols-3 gap-2 rounded-full bg-sand/70 p-1">
          {TYPES.map((t) => (
            <button type="button" key={t.id} onClick={() => setType(t.id)} aria-pressed={type === t.id}
              className={cn('rounded-full py-2 text-sm font-semibold', type === t.id ? 'bg-forest text-cream' : 'text-bark')}><T>{t.label}</T></button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="label"><T>Code</T><input name="code" required defaultValue={code} placeholder={tr(`${prefix}XXXXXXXX`)} className="field uppercase" /></label>
          <label className="label"><T>Mobile number or email used</T><input name="email" required placeholder={tr("01XXXXXXXXX")} className="field" /></label>
          <button className="btn btn-ember" disabled={pending}><T>{pending ? 'Checking…' : 'Track'}</T></button>
        </div>
        {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert"><T>{state.error}</T></p>}
      </form>

      {r && (
        <div className="card mt-6 space-y-5 p-5" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-bold text-forest"><T>{r.kind === 'order' ? 'Order' : r.kind === 'repair' ? 'Repair' : 'Project'}</T> {r.code}</h2>
            <span className="text-sm text-muted"><T>Since</T> <T>{fmtDate(r.createdAt)}</T></span>
          </div>
          <StatusTimeline flow={r.kind === 'order' ? ORDER_FLOW : r.kind === 'repair' ? repairFlow(r.dropoff) : PROJECT_FLOW} status={r.status} />
          {r.kind === 'order' && (
            <div className="text-sm">
              <p><T>{r.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</T></p>
              <p className="mt-1"><T>Total</T> <b>{taka(r.total)}</b> <T>· payment</T> <b><T>{r.paymentStatus}</T></b></p>
            </div>
          )}
          {r.kind === 'repair' && (
            <div className="text-sm">
              <p className="capitalize"><T>{r.device}</T> · <T>{r.model}</T></p>
              {r.quote != null && <p className="mt-1"><T>Quote:</T> <b className="text-forest">{taka(r.quote)}</b></p>}
              {r.techNotes && <p className="mt-2 rounded-xl bg-sand/60 p-3"><T>Technician:</T> <T>{r.techNotes}</T></p>}
            </div>
          )}
          {r.kind === 'project' && (
            <div className="text-sm">
              <p className="font-semibold"><T>{r.title}</T></p>
              {r.quote != null && <p className="mt-1"><T>Quote:</T> <b className="text-forest">{taka(r.quote)}</b></p>}
              {r.adminNotes && <p className="mt-2 rounded-xl bg-sand/60 p-3"><T>Note from us:</T> <T>{r.adminNotes}</T></p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
