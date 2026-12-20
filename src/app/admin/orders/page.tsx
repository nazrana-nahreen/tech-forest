import Link from 'next/link';
import { and, desc, eq, ilike, or } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { updateOrder } from '@/app/actions/admin';
import { ORDER_STATUSES, cn, fmtDate, taka } from '@/lib/utils';
import { Badge, PageHead } from '../ui';

export const metadata = { title: 'Orders' };

export default async function Orders({ searchParams }: PageProps<'/admin/orders'>) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === 'string' && ORDER_STATUSES.includes(sp.status as never) ? sp.status : '';
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 60) : '';
  const o = schema.orders;
  const rows = await db.query.orders.findMany({
    where: and(status ? eq(o.status, status) : undefined, q ? or(ilike(o.code, `%${q}%`), ilike(o.name, `%${q}%`), ilike(o.phone, `%${q}%`)) : undefined),
    orderBy: desc(o.createdAt), limit: 100, with: { items: true },
  });
  return (
    <>
      <PageHead title="Orders" sub={`${rows.length} shown`}>
        <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Code, name, phone" className="field !min-h-10 !py-2" />{status && <input type="hidden" name="status" value={status} />}<button className="btn btn-outline btn-sm text-forest">Search</button></form>
      </PageHead>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {['', ...ORDER_STATUSES].map((s) => <Link key={s} href={s ? `?status=${s}` : '?'} className={cn('chip capitalize ring-1', status === s ? 'bg-forest text-cream ring-forest' : 'ring-bark/15')}>{s || 'All'}</Link>)}
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <details key={r.id} className="card group overflow-hidden" open={rows.length === 1}>
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-6 gap-y-1 p-4 text-sm">
              <b className="text-forest">{r.code}</b><span>{r.name}</span><span className="text-muted">{r.phone}</span>
              <b>{taka(r.total)}</b><span className="text-xs uppercase text-muted">{r.paymentMethod}</span>
              <Badge s={r.status} /><Badge s={r.paymentStatus} /><span className="ml-auto text-xs text-muted">{fmtDate(r.createdAt)}</span>
            </summary>
            <div className="grid gap-4 border-t border-bark/10 bg-sand/30 p-4 text-sm md:grid-cols-[1.3fr_1fr_1fr]">
              <ul>{r.items.map((i) => <li key={i.id}>{i.name}{i.color && ` · ${i.color}`} × {i.qty} — {taka(i.price * i.qty)}</li>)}<li className="mt-1 text-muted">Delivery {taka(r.shipping)}</li></ul>
              <p>{r.email}<br />{r.delivery === 'pickup' ? 'Shop pickup' : `${r.address}, ${r.city}`}{r.notes && <><br /><i>“{r.notes}”</i></>}{r.tranId && <><br /><span className="text-xs text-muted">Txn {r.tranId}</span></>}</p>
              <form action={updateOrder} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={r.id} />
                <label className="label">Status<select name="status" defaultValue={r.status} className="field !min-h-9 !py-1.5">{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
                <label className="label">Payment<select name="paymentStatus" defaultValue={r.paymentStatus} className="field !min-h-9 !py-1.5">{['unpaid', 'pending', 'paid', 'failed'].map((s) => <option key={s}>{s}</option>)}</select></label>
                <button className="btn btn-forest btn-sm">Update</button>
              </form>
            </div>
          </details>
        ))}
        {!rows.length && <p className="card p-6 text-muted">No orders.</p>}
      </div>
    </>
  );
}
