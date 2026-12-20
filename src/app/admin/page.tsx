import Link from 'next/link';
import { desc, inArray, lte, ne, sql } from 'drizzle-orm';
import { AlertTriangle } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { fmtDate, taka } from '@/lib/utils';
import { Badge, PageHead, td, th } from './ui';

export default async function AdminHome() {
  await requireAdmin();
  const o = schema.orders;
  const [[rev], [counts], [rep], [proj], low, recent, [msgs]] = await Promise.all([
    db.select({ total: sql<number>`coalesce(sum(${o.total}),0)::int`, month: sql<number>`coalesce(sum(${o.total}) filter (where ${o.createdAt} > now() - interval '30 days'),0)::int` }).from(o).where(ne(o.status, 'cancelled')),
    db.select({ all: sql<number>`count(*)::int`, pending: sql<number>`count(*) filter (where ${o.status} = 'pending')::int` }).from(o),
    db.select({ open: sql<number>`count(*)::int` }).from(schema.repairs).where(sql`${schema.repairs.status} not in ('collected','cancelled')`),
    db.select({ open: sql<number>`count(*)::int` }).from(schema.projects).where(inArray(schema.projects.status, ['submitted', 'reviewing'])),
    db.select().from(schema.products).where(lte(schema.products.stock, schema.products.lowStockAt)).orderBy(schema.products.stock).limit(8),
    db.select().from(o).orderBy(desc(o.createdAt)).limit(8),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.messages),
  ]);
  const cards = [
    ['Revenue (30 days)', taka(rev.month), `${taka(rev.total)} all time`, '/admin/orders'],
    ['Orders to confirm', counts.pending, `${counts.all} orders total`, '/admin/orders?status=pending'],
    ['Open repairs', rep.open, 'Not yet collected', '/admin/repairs'],
    ['New project requests', proj.open, 'Need review / quote', '/admin/projects'],
  ];
  return (
    <>
      <PageHead title="Dashboard" sub="Everything happening in the forest today." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([l, v, s, h]) => (
          <Link key={l as string} href={h as string} className="card p-5 transition hover:shadow-lift">
            <p className="text-sm text-muted">{l}</p><p className="mt-1 font-display text-3xl font-bold text-forest">{v}</p><p className="text-xs text-muted">{s}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="card overflow-x-auto">
          <div className="flex items-center justify-between p-4"><h2 className="text-xl font-bold text-forest">Recent orders</h2><Link href="/admin/orders" className="text-sm font-semibold text-ember">All orders</Link></div>
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-sand/50"><tr><th className={th}>Code</th><th className={th}>Customer</th><th className={th}>Total</th><th className={th}>Status</th><th className={th}>Date</th></tr></thead>
            <tbody className="divide-y divide-bark/10">
              {recent.map((r) => <tr key={r.id}><td className={td}><Link href={`/admin/orders?q=${r.code}`} className="font-semibold text-forest">{r.code}</Link></td><td className={td}>{r.name}</td><td className={td}>{taka(r.total)}</td><td className={td}><Badge s={r.status} /></td><td className={td}>{fmtDate(r.createdAt)}</td></tr>)}
              {!recent.length && <tr><td className={td} colSpan={5}>No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="card p-4">
          <h2 className="flex items-center gap-2 text-xl font-bold text-forest"><AlertTriangle className="size-5 text-ember" /> Low stock</h2>
          <ul className="mt-3 divide-y divide-bark/10 text-sm">
            {low.map((p) => <li key={p.id} className="flex justify-between gap-2 py-2"><Link href={`/admin/inventory?product=${p.id}`} className="hover:text-forest">{p.name}</Link><b className={p.stock === 0 ? 'text-red-700' : 'text-ember'}>{p.stock}</b></li>)}
            {!low.length && <li className="py-2 text-muted">All products are well stocked.</li>}
          </ul>
          <p className="mt-4 text-sm text-muted">{msgs.n} contact message(s) · <Link href="/admin/messages" className="text-ember">view</Link></p>
        </div>
      </div>
    </>
  );
}
