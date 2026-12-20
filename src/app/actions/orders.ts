'use server';
import { and, eq, gte, inArray, sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { PREVIEW_ERROR, isPreview } from '@/lib/preview';
import { makeCode, shippingFor } from '@/lib/codes';
import { DISTRICTS, bdPhone } from '@/lib/utils';
import { initPayment, onlinePaymentEnabled } from '@/lib/sslcommerz';

const Checkout = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.union([z.literal(''), z.email('Enter a valid email or leave it empty').max(120)]).optional(),
  phone: z.string().transform((s, ctx) => bdPhone(s) ?? (ctx.addIssue({ code: 'custom', message: 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX)' }), z.NEVER)),
  delivery: z.enum(['delivery', 'pickup']),
  address: z.string().trim().max(300),
  city: z.string().trim().max(60),
  paymentMethod: z.enum(['cod', 'online']),
  notes: z.string().trim().max(500).optional(),
  items: z.array(z.object({
    id: z.number().int().positive(), qty: z.number().int().min(1).max(20),
    picks: z.record(z.string().max(40), z.string().max(60)).optional(),
  })).min(1, 'Your cart is empty').max(30),
}).refine((d) => d.delivery === 'pickup' || (d.address.length >= 5 && (DISTRICTS as readonly string[]).includes(d.city)), { message: 'Enter your delivery address and choose a district', path: ['address'] });

export type CheckoutResult = { ok: true; code: string; redirect: string } | { ok: false; error: string; stock?: { id: number; stock: number }[] };

class StockError extends Error { constructor(public items: { id: number; stock: number }[]) { super('stock'); } }

export async function rememberOrder(code: string) {
  const jar = await cookies();
  const cur = (jar.get('tf_orders')?.value ?? '').split('.').filter(Boolean);
  jar.set('tf_orders', [code, ...cur.filter((c) => c !== code)].slice(0, 15).join('.'), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 60, path: '/',
  });
}

export async function placeOrder(input: unknown): Promise<CheckoutResult> {
  if (isPreview) return { ok: false, error: PREVIEW_ERROR };
  const user = await getUser();
  if (!user) return { ok: false, error: 'Please log in to place your order. Your cart is saved.' };
  const parsed = Checkout.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.paymentMethod === 'online' && !onlinePaymentEnabled()) return { ok: false, error: 'Online payment is not available yet. Please choose cash on delivery.' };

  // merge duplicate lines, load live prices
  const lines = new Map<string, { id: number; qty: number; picks: Record<string, string> }>();
  for (const it of d.items) {
    const picks = it.picks ?? {};
    const k = `${it.id}|${JSON.stringify(Object.entries(picks).sort())}`;
    const prev = lines.get(k);
    lines.set(k, { id: it.id, picks, qty: Math.min(20, (prev?.qty ?? 0) + it.qty) });
  }
  const ids = [...new Set([...lines.values()].map((l) => l.id))];
  const rows = await db.select().from(schema.products).where(and(inArray(schema.products.id, ids), eq(schema.products.active, true)));
  if (rows.length !== ids.length) return { ok: false, error: 'Some items are no longer available. Please review your cart.' };
  if (rows.some((r) => r.price <= 0)) return { ok: false, error: 'One item has no price yet. Please call us to order it.' };

  // re-price every line on the server from the chosen colour and options
  const items = [...lines.values()].map((l) => {
    const p = rows.find((r) => r.id === l.id)!;
    const sw = p.colors.find((c) => c.name === l.picks.Color) ?? p.colors[0];
    let delta = sw?.delta ?? 0;
    const chosen: string[] = sw ? [sw.name] : [];
    for (const o of p.options) {
      const v = o.values.find((x) => x.label === l.picks[o.name]) ?? o.values[0];
      if (v) { delta += v.delta ?? 0; chosen.push(v.label); }
    }
    return {
      productId: p.id, name: p.name, price: Math.max(0, p.price + delta), qty: l.qty, color: sw?.name ?? null,
      variant: chosen.join(' / ') || null, preorder: p.preorder,
    };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = shippingFor(subtotal, d.delivery, d.city);
  const total = subtotal + shipping;
  const code = makeCode('TF');
  const tranId = d.paymentMethod === 'online' ? makeCode('TX', 12) : null;

  try {
    await db.transaction(async (tx) => {
      const short: { id: number; stock: number }[] = [];
      const need = new Map<number, number>();
      for (const i of items) need.set(i.productId, (need.get(i.productId) ?? 0) + i.qty);
      for (const [pid, qty] of need) {
        const row = rows.find((r) => r.id === pid)!;
        // pre-order items may be ordered beyond stock; take what is on the shelf, the rest arrives later
        if (row.preorder && row.stock < qty) {
          const take = Math.max(0, row.stock);
          if (take > 0) {
            const upd = await tx.update(schema.products).set({ stock: sql`${schema.products.stock} - ${take}` }).where(eq(schema.products.id, pid)).returning({ stock: schema.products.stock });
            await tx.insert(schema.inventoryMovements).values({ productId: pid, delta: -take, reason: 'sale', note: `${code} (pre-order)`, stockAfter: upd[0].stock });
          }
          continue;
        }
        const upd = await tx.update(schema.products).set({ stock: sql`${schema.products.stock} - ${qty}` })
          .where(and(eq(schema.products.id, pid), gte(schema.products.stock, qty))).returning({ stock: schema.products.stock });
        if (!upd.length) short.push({ id: pid, stock: rows.find((r) => r.id === pid)!.stock });
        else await tx.insert(schema.inventoryMovements).values({ productId: pid, delta: -qty, reason: 'sale', note: code, stockAfter: upd[0].stock });
      }
      if (short.length) throw new StockError(short);
      const [order] = await tx.insert(schema.orders).values({
        code, userId: user.id, name: d.name, email: (d.email || '').toLowerCase(), phone: d.phone,
        address: d.delivery === 'pickup' ? 'Pickup from shop' : d.address, city: d.delivery === 'pickup' ? '-' : d.city,
        delivery: d.delivery, paymentMethod: d.paymentMethod, paymentStatus: d.paymentMethod === 'online' ? 'pending' : 'unpaid',
        tranId, subtotal, shipping, total, notes: d.notes || null,
      }).returning();
      await tx.insert(schema.orderItems).values(items.map((i) => ({ ...i, orderId: order.id })));
    });
  } catch (e) {
    if (e instanceof StockError) return { ok: false, error: 'Some items just went out of stock — quantities were updated.', stock: e.items };
    console.error(e);
    return { ok: false, error: 'Could not place the order. Please try again.' };
  }

  await rememberOrder(code);
  if (d.paymentMethod === 'online' && tranId) {
    try {
      const url = await initPayment({ tranId, total, code, name: d.name, email: d.email || 'customer@techforest.shop', phone: d.phone, address: d.delivery === 'pickup' ? 'Shop pickup' : d.address, city: d.city || 'Chattogram', items: items.length });
      return { ok: true, code, redirect: url };
    } catch (e) {
      console.error(e);
      return { ok: true, code, redirect: `/order/${code}?pay=error` };
    }
  }
  return { ok: true, code, redirect: `/order/${code}?placed=1` };
}

/** Retry online payment, or switch a failed online order to cash on delivery. */
export async function changePayment(code: string, to: 'online' | 'cod'): Promise<{ redirect?: string; error?: string }> {
  const jar = await cookies();
  const user = await getUser();
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.code, String(code)), with: { items: true } });
  const mine = order && ((user && order.userId === user.id) || (jar.get('tf_orders')?.value ?? '').split('.').includes(order.code));
  if (!order || !mine) return { error: 'Order not found' };
  if (order.paymentStatus === 'paid' || order.status === 'cancelled') return { error: 'This order can no longer be changed.' };
  if (to === 'cod') {
    await db.update(schema.orders).set({ paymentMethod: 'cod', paymentStatus: 'unpaid' }).where(eq(schema.orders.id, order.id));
    return { redirect: `/order/${order.code}?placed=1` };
  }
  if (!onlinePaymentEnabled()) return { error: 'Online payment is not available yet.' };
  const tranId = makeCode('TX', 12);
  await db.update(schema.orders).set({ paymentMethod: 'online', paymentStatus: 'pending', tranId }).where(eq(schema.orders.id, order.id));
  try {
    return { redirect: await initPayment({ tranId, total: order.total, code: order.code, name: order.name, email: order.email || 'customer@techforest.shop', phone: order.phone, address: order.address, city: order.city === '-' ? 'Chattogram' : order.city, items: order.items.length }) };
  } catch {
    return { error: 'Payment gateway is not responding. Please try again or choose cash on delivery.' };
  }
}
