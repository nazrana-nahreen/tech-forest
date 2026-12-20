import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { fmtDate, pointsFor } from '@/lib/utils';
import { myOrders } from '../data';
import { PanelHead } from '../ui';

export const metadata: Metadata = { title: 'Forest points' };

export default async function Points() {
  const user = await requireUser();
  const delivered = (await myOrders(user.id)).filter((o) => o.status === 'delivered');
  const total = delivered.reduce((s, o) => s + pointsFor(o.subtotal), 0);
  return (
    <>
      <PanelHead title="Forest points" crumb="Points" />
      <div className="logs rounded-3xl p-6 text-cream">
        <span className="text-sm text-cream/70">Your balance</span>
        <b className="block font-display text-5xl text-amber">{total}</b>
        <p className="mt-2 text-sm text-cream/75">1 point for every ৳100 on delivered orders. <Link href="/info/points" className="underline">How points work</Link></p>
      </div>
      <div className="mt-5 divide-y divide-bark/10 rounded-3xl bg-paper px-6 shadow-soft ring-1 ring-bark/5">
        {delivered.length === 0 && <p className="py-10 text-center text-muted">Points appear here after your first delivered order.</p>}
        {delivered.map((o) => (
          <div key={o.id} className="flex items-center justify-between py-4 text-sm"><span><b>{o.code}</b> <span className="text-muted">· {fmtDate(o.createdAt)}</span></span><b className="text-forest">+{pointsFor(o.subtotal)}</b></div>
        ))}
      </div>
    </>
  );
}
