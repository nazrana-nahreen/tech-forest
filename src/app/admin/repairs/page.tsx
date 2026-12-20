import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { updateRepair } from '@/app/actions/admin';
import { fmtDate, repairFlow, taka } from '@/lib/utils';
import { Badge, PageHead } from '../ui';

export const metadata = { title: 'Repairs' };

export default async function Repairs({ searchParams }: PageProps<'/admin/repairs'>) {
  await requireAdmin();
  const pickupOnly = (await searchParams).pickup === '1';
  const rows = await db.select({ r: schema.repairs, svc: schema.services.name }).from(schema.repairs)
    .leftJoin(schema.services, eq(schema.repairs.serviceId, schema.services.id)).where(pickupOnly ? eq(schema.repairs.dropoff, 'home-pickup') : undefined).orderBy(desc(schema.repairs.createdAt)).limit(150);
  return (
    <>
      <PageHead title="Repairs" sub="Servicing tickets (RP-)">
        <div className="flex gap-2 text-sm">
          <a href="/admin/repairs" className={pickupOnly ? 'btn btn-outline btn-sm' : 'btn btn-forest btn-sm'}>All</a>
          <a href="/admin/repairs?pickup=1" className={pickupOnly ? 'btn btn-forest btn-sm' : 'btn btn-outline btn-sm'}>Home pickups</a>
        </div>
      </PageHead>
      <div className="space-y-3">
        {rows.map(({ r, svc }) => (
          <details key={r.id} className="card overflow-hidden">
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-6 gap-y-1 p-4 text-sm">
              <b className="text-forest">{r.code}</b>{r.dropoff === 'home-pickup' && <span className="chip bg-ember text-white">Pickup</span>}<span className="capitalize">{r.device}</span><span>{r.brand} {r.model}</span><span>{r.name} · {r.phone}</span>
              <Badge s={r.status} /><span className="ml-auto text-xs text-muted">{fmtDate(r.createdAt)}{r.preferredDate && ` · wants ${r.preferredDate}`}</span>
            </summary>
            <div className="grid gap-4 border-t border-bark/10 bg-sand/30 p-4 text-sm md:grid-cols-2">
              <div>
                <p><b>Service:</b> {svc ?? 'Diagnose'} · <b>Drop-off:</b> {r.dropoff}</p>
                <p className="mt-1"><b>Issue:</b> {r.issue}</p>
                <p className="mt-1 text-muted">{r.email}{r.orderCode && ` · bought here: ${r.orderCode}`}</p>
                {r.dropoff === 'home-pickup' && (
                  <div className="mt-3 rounded-xl bg-paper p-3">
                    <p><b>Pickup:</b> {r.pickupAddress}, {r.pickupDistrict}</p>
                    <p><b>When:</b> {r.preferredDate} · {r.pickupSlot}</p>
                    <p><b>Fee:</b> {r.pickupFee != null ? taka(r.pickupFee) : '—'}</p>
                  </div>
                )}
              </div>
              <form action={updateRepair} className="grid gap-2 sm:grid-cols-2">
                <input type="hidden" name="id" value={r.id} />
                <label className="label">Status<select name="status" defaultValue={r.status} className="field !min-h-9 !py-1.5">{[...repairFlow(r.dropoff), 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select></label>
                <label className="label">Quote (৳)<input name="quote" type="number" min={0} defaultValue={r.quote ?? ''} className="field !min-h-9 !py-1.5" /></label>
                {r.dropoff === 'home-pickup' && <label className="label sm:col-span-2">Driver / vehicle<input name="vehicle" defaultValue={r.vehicle ?? ''} placeholder="e.g. Rahim · Van CTG-12" className="field !min-h-9 !py-1.5" /></label>}
                <label className="label sm:col-span-2">Note to customer<textarea name="techNotes" defaultValue={r.techNotes ?? ''} className="field !min-h-16" /></label>
                <button className="btn btn-forest btn-sm sm:col-span-2">Update repair</button>
              </form>
            </div>
          </details>
        ))}
        {!rows.length && <p className="card p-6 text-muted">No repairs yet.</p>}
      </div>
    </>
  );
}
