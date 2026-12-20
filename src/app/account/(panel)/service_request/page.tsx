import { T } from '@/components/lang';
import Link from 'next/link';
import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { Truck, Wrench } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { StatusTimeline } from '@/components/status-timeline';
import { fmtDate, repairFlow, taka } from '@/lib/utils';
import { Empty, PanelHead, Status } from '../ui';

export const metadata: Metadata = { title: 'Service requests' };

export default async function ServiceRequests() {
  const user = await requireUser();
  const list = await db.select().from(schema.repairs).where(eq(schema.repairs.userId, user.id)).orderBy(desc(schema.repairs.createdAt));
  return (
    <>
      <PanelHead title="Service requests" crumb="Service requests" action={<Link href="/servicing#book" className="btn btn-ember btn-sm"><T>New request</T></Link>} />
      {list.length === 0 ? <Empty icon={Wrench} text="No repair requests yet. Walk in or book a home pickup." href="/servicing#book" cta="Create now" /> : (
        <div className="space-y-4">
          {list.map((r) => (
            <article key={r.id} className="rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><b className="font-display text-lg">{r.code}</b> <span className="text-sm text-muted">· <T>{r.brand}</T> <T>{r.model}</T> · <T>{fmtDate(r.createdAt)}</T></span></div>
                <div className="flex gap-2">{r.dropoff === 'home-pickup' && <span className="chip bg-forest/10 text-forest"><Truck className="size-3.5" /> <T>Home pickup</T></span>}<Status s={r.status} /></div>
              </div>
              <p className="mt-2 text-sm text-bark/80"><T>{r.issue}</T></p>
              {r.dropoff === 'home-pickup' && (
                <p className="mt-2 text-xs text-muted"><T>Pickup:</T> <T>{r.pickupAddress}</T>, <T>{r.pickupDistrict}</T> · <T>{r.preferredDate}</T> <T>{r.pickupSlot}</T><T>{r.vehicle ? ` · Vehicle: ${r.vehicle}` : ''}</T></p>
              )}
              <div className="mt-4"><StatusTimeline flow={repairFlow(r.dropoff)} status={r.status} /></div>
              {(r.quote || r.techNotes) && <p className="mt-3 rounded-2xl bg-sand/50 p-3 text-sm">{r.quote ? <><T>Quote:</T> <b>{taka(r.quote)}</b>. </> : null}<T>{r.techNotes}</T></p>}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
