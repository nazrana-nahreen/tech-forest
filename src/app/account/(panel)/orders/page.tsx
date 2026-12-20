import { T } from '@/components/lang';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ClipboardList } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { fmtDate, taka } from '@/lib/utils';
import { myOrders } from '../data';
import { Empty, PanelHead, Status } from '../ui';

export const metadata: Metadata = { title: 'My orders' };

export default async function Orders() {
  const user = await requireUser();
  const orders = await myOrders(user.id);
  return (
    <>
      <PanelHead title="Order history" crumb="Orders" />
      {orders.length === 0 ? <Empty icon={ClipboardList} text="You haven’t placed any order yet." href="/accessories" cta="Start shopping" /> : (
        <div className="space-y-4">
          {orders.map((o) => (
            <article key={o.id} className="rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><b className="font-display text-lg">{o.code}</b> <span className="text-xs text-muted">· <T>{fmtDate(o.createdAt)}</T></span></div>
                <div className="flex items-center gap-2"><Status s={o.status} />{o.paymentMethod === 'online' && <Status s={o.paymentStatus} />}</div>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-bark/85">
                {o.items.map((i) => <li key={i.id}><T>{i.name}</T>{(i.variant || i.color) && <span className="text-muted"> · <T>{i.variant || i.color}</T></span>} × {i.qty}{i.preorder && <span className="chip ml-1 bg-forest/10 text-forest"><T>Pre-order</T></span>}</li>)}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-bark/10 pt-3">
                <b>{taka(o.total)}</b>
                <div className="flex gap-2">
                  {o.status === 'delivered' && <Link href={`/servicing?pickup=1&order=${o.code}#book`} className="btn btn-outline btn-sm text-forest"><T>Problem? Home pickup</T></Link>}
                  <Link href={`/order/${o.code}`} className="btn btn-forest btn-sm"><T>View</T></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
