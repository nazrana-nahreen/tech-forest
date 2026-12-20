import type { Metadata } from 'next';
import { Wallet } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { fmtDate, taka } from '@/lib/utils';
import { myOrders } from '../data';
import { Empty, PanelHead, Status } from '../ui';

export const metadata: Metadata = { title: 'Transactions' };

export default async function Transactions() {
  const user = await requireUser();
  const orders = (await myOrders(user.id)).filter((o) => o.status !== 'cancelled');
  const paid = orders.filter((o) => o.paymentStatus === 'paid' || o.status === 'delivered').reduce((s, o) => s + o.total, 0);
  return (
    <>
      <PanelHead title="Transactions" crumb="Transactions" />
      <div className="mb-5 rounded-3xl bg-forest p-5 text-cream"><span className="text-sm text-cream/70">Total paid</span><b className="block font-display text-4xl">{taka(paid)}</b></div>
      {orders.length === 0 ? <Empty icon={Wallet} text="No transactions yet." /> : (
        <div className="overflow-x-auto rounded-3xl bg-paper shadow-soft ring-1 ring-bark/5">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr><th className="p-4">Date</th><th className="p-4">Order</th><th className="p-4">Method</th><th className="p-4">Status</th><th className="p-4 text-right">Amount</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-bark/8">
                  <td className="p-4">{fmtDate(o.createdAt)}</td><td className="p-4 font-semibold">{o.code}</td>
                  <td className="p-4">{o.paymentMethod === 'online' ? 'Online' : 'Cash on delivery'}</td>
                  <td className="p-4"><Status s={o.paymentMethod === 'online' ? o.paymentStatus : o.status === 'delivered' ? 'paid' : 'unpaid'} /></td>
                  <td className="p-4 text-right font-semibold">{taka(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
