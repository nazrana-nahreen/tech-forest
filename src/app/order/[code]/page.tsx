import { T } from '@/components/lang';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { onlinePaymentEnabled } from '@/lib/sslcommerz';
import { StatusTimeline, statusLabel } from '@/components/status-timeline';
import { ORDER_FLOW, fmtDate, taka } from '@/lib/utils';
import { PaymentActions } from './payment-actions';

export const metadata: Metadata = { title: 'Your order' };

export default async function OrderPage({ params, searchParams }: PageProps<'/order/[code]'>) {
  const { code } = await params;
  const sp = await searchParams;
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.code, code.toUpperCase()), with: { items: true } });
  if (!order) notFound();
  const user = await getUser();
  const recent = ((await cookies()).get('tf_orders')?.value ?? '').split('.');
  const canSee = (user && (order.userId === user.id || user.role === 'admin')) || recent.includes(order.code);
  if (!canSee) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <h1 className="text-3xl font-bold text-forest"><T>Order</T> {order.code}</h1>
        <p className="mt-2 text-muted"><T>To see this order, use the tracking page with the email you ordered with.</T></p>
        <Link href={`/track?type=order&code=${order.code}`} className="btn btn-ember mt-6"><T>Track order</T></Link>
      </div>
    );
  }
  const payProblem = order.paymentMethod === 'online' && order.paymentStatus !== 'paid' && order.status !== 'cancelled';

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 lg:px-6">
      {sp.placed || sp.paid ? (
        <div className="mb-8 flex items-start gap-4 rounded-3xl bg-forest p-5 text-cream">
          <CheckCircle2 className="size-10 shrink-0 text-amber" />
          <div>
            <h1 className="text-3xl font-bold"><T>{sp.paid ? 'Payment received — thank you!' : 'Order placed — thank you!'}</T></h1>
            <p className="mt-1 text-cream/80"><T>We’ll call you on</T> {order.phone} <T>to confirm. Keep your order code:</T> <b className="text-amber">{order.code}</b></p>
          </div>
        </div>
      ) : (
        <h1 className="mb-6 text-4xl font-bold text-forest"><T>Order</T> {order.code}</h1>
      )}

      {payProblem && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-amber/15 p-5 ring-1 ring-amber/40">
          <p className="flex items-center gap-2 font-semibold text-bark"><AlertTriangle className="size-5 text-ember" />
            <T>{order.paymentStatus === 'failed' ? (sp.pay === 'cancelled' ? 'Payment was cancelled.' : 'Payment did not go through.') : 'Payment not completed yet.'}</T>
          </p>
          <PaymentActions code={order.code} online={onlinePaymentEnabled()} />
        </div>
      )}

      <div className="card p-5">
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span className="text-muted"><T>Placed</T> <T>{fmtDate(order.createdAt)}</T></span>
          <span><T>Payment:</T> <b><T>{order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online'}</T></b> · <b className={order.paymentStatus === 'paid' ? 'text-forest' : 'text-ember'}><T>{statusLabel(order.paymentStatus)}</T></b></span>
        </div>
        <div className="mt-6"><StatusTimeline flow={ORDER_FLOW} status={order.status} /></div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="card p-5">
          <h2 className="text-xl font-bold text-forest"><T>Items</T></h2>
          <ul className="mt-3 divide-y divide-bark/10 text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2.5">
                <span><T>{i.name}</T>{(i.variant || i.color) && <span className="text-muted"> · <T>{i.variant || i.color}</T></span>}{i.preorder && <span className="chip ml-1 bg-forest/10 text-forest"><T>Pre-order</T></span>} <span className="text-muted">× {i.qty}</span></span>
                <b>{taka(i.price * i.qty)}</b>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-bark/10 pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted"><T>Subtotal</T></dt><dd>{taka(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted"><T>Delivery</T></dt><dd><T>{order.shipping ? taka(order.shipping) : 'Free'}</T></dd></div>
            <div className="flex justify-between text-lg font-bold"><dt><T>Total</T></dt><dd className="text-forest">{taka(order.total)}</dd></div>
          </dl>
        </div>
        <div className="card p-5 text-sm">
          <h2 className="text-xl font-bold text-forest"><T>{order.delivery === 'pickup' ? 'Pickup' : 'Delivery'}</T></h2>
          <p className="mt-3 font-semibold"><T>{order.name}</T></p>
          <p className="text-muted">{order.phone}<br />{order.email}</p>
          <p className="mt-2"><T>{order.delivery === 'pickup' ? 'Collect from the Tech Forest shop' : `${order.address}, ${order.city}`}</T></p>
          {order.notes && <p className="mt-2 text-muted"><T>Note:</T> {order.notes}</p>}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/accessories" className="btn btn-ember"><T>Continue shopping</T></Link>
        {user && <Link href="/account/orders" className="btn btn-outline text-forest"><T>My orders</T></Link>}
      </div>
    </div>
  );
}
