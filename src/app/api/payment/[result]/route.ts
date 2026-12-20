import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { onlinePaymentEnabled, siteUrl, validatePayment } from '@/lib/sslcommerz';

/**
 * SSLCommerz posts here after payment: success | fail | cancel | ipn.
 * Never trust the posted status — always re-validate with the gateway using val_id.
 */
export async function POST(req: Request, { params }: RouteContext<'/api/payment/[result]'>) {
  const { result } = await params;
  if (!onlinePaymentEnabled() || !['success', 'fail', 'cancel', 'ipn'].includes(result)) return new Response('Not found', { status: 404 });
  const form = await req.formData();
  const tranId = String(form.get('tran_id') ?? '');
  const valId = String(form.get('val_id') ?? '');
  const order = tranId ? await db.query.orders.findFirst({ where: eq(schema.orders.tranId, tranId) }) : undefined;
  const back = (q: string) => Response.redirect(`${siteUrl()}/order/${order?.code ?? ''}?${q}`, 303);
  if (!order) return result === 'ipn' ? new Response('unknown', { status: 404 }) : Response.redirect(`${siteUrl()}/track`, 303);

  if ((result === 'success' || result === 'ipn') && valId) {
    try {
      const v = await validatePayment(valId);
      const ok = (v.status === 'VALID' || v.status === 'VALIDATED') && v.tran_id === tranId && Math.round(Number(v.amount)) === order.total && (v.currency ?? 'BDT') === 'BDT';
      if (ok) {
        await db.update(schema.orders).set({ paymentStatus: 'paid', valId, status: order.status === 'pending' ? 'confirmed' : order.status })
          .where(and(eq(schema.orders.id, order.id), eq(schema.orders.tranId, tranId)));
        return result === 'ipn' ? new Response('ok') : back('paid=1');
      }
    } catch (e) { console.error('payment validation failed', e); }
  }
  if (order.paymentStatus !== 'paid') {
    await db.update(schema.orders).set({ paymentStatus: 'failed' }).where(and(eq(schema.orders.id, order.id), eq(schema.orders.tranId, tranId)));
  }
  return result === 'ipn' ? new Response('not valid') : back(result === 'cancel' ? 'pay=cancelled' : 'pay=failed');
}
