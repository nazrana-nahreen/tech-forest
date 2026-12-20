'use server';
import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { saveUpload } from '@/lib/uploads';
import { videoEmbed } from '@/lib/video';
import { COMPLAINT_STATUSES, ORDER_STATUSES, PROJECT_STATUSES, REPAIR_STATUSES, slugify } from '@/lib/utils';
import { parseColors, parseFaqs, parseOptions, parseSpecGroups } from '@/lib/product-text';

export type AdminState = { ok?: boolean; error?: string; message?: string } | null;
const optInt = z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().int().min(0).max(100_000_000).optional());

/* ---------------- products ---------------- */
const ProductInput = z.object({
  id: optInt,
  name: z.string().trim().min(2).max(120),
  brandId: optInt,
  categoryId: optInt,
  price: z.coerce.number().int().min(0).max(10_000_000),
  comparePrice: optInt,
  lowStockAt: z.coerce.number().int().min(0).max(1000),
  sku: z.string().trim().max(40).optional(),
  description: z.string().trim().max(4000),
  specGroups: z.string().max(8000),
  keyFeatures: z.string().max(2000),
  options: z.string().max(4000),
  faqs: z.string().max(8000),
  colors: z.string().max(3000),
  preorder: z.preprocess((v) => v === 'on', z.boolean()),
  preorderNote: z.string().trim().max(200).optional(),
  videos: z.string().max(3000),
  keepImages: z.string().max(4000),
  featured: z.preprocess((v) => v === 'on', z.boolean()),
  isNew: z.preprocess((v) => v === 'on', z.boolean()),
  active: z.preprocess((v) => v === 'on', z.boolean()),
  initialStock: optInt,
});

export async function saveProduct(_: AdminState, fd: FormData): Promise<AdminState> {
  const admin = await requireAdmin();
  const parsed = ProductInput.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: `${parsed.error.issues[0].path.join('.')}: ${parsed.error.issues[0].message}` };
  const d = parsed.data;

  const specGroups = parseSpecGroups(d.specGroups);
  const specs = Object.fromEntries(specGroups.flatMap((g) => g.rows.map((r) => [r.k, r.v])));
  const colors = parseColors(d.colors);
  if (typeof colors === 'string') return { error: colors };
  const options = parseOptions(d.options);
  if (typeof options === 'string') return { error: options };
  const faqs = parseFaqs(d.faqs);
  const keyFeatures = d.keyFeatures.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean).slice(0, 10).map((l) => l.slice(0, 160));
  const videos = [];
  for (const l of d.videos.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const [kind, title, url] = l.split('|').map((x) => x.trim());
    if (!['demo', 'setup', 'unboxing'].includes(kind) || !title || !url || !videoEmbed(url)) return { error: 'Videos: one per line like “demo | Title | https://youtu.be/…”.' };
    videos.push({ kind: kind as 'demo' | 'setup' | 'unboxing', title: title.slice(0, 100), url });
  }
  const images = d.keepImages.split('\n').map((x) => x.trim()).filter((x) => /^\/(uploads|images)\/[\w.-]+$/.test(x));
  try {
    for (const f of fd.getAll('newImages')) {
      if (f instanceof File && f.size > 0) { const s = await saveUpload(f, ['image']); if (s) images.push(s.url); }
    }
  } catch (e) { return { error: (e as Error).message }; }

  const values = {
    name: d.name, brandId: d.brandId ?? null, categoryId: d.categoryId ?? null, price: d.price,
    comparePrice: d.comparePrice && d.comparePrice > d.price ? d.comparePrice : null, lowStockAt: d.lowStockAt, sku: d.sku || null,
    description: d.description, specs, specGroups, keyFeatures, options, faqs, colors, videos, images: images.slice(0, 12),
    preorder: d.preorder, preorderNote: d.preorderNote || null, featured: d.featured, isNew: d.isNew, active: d.active,
  };

  let id = d.id;
  if (id) {
    await db.update(schema.products).set(values).where(eq(schema.products.id, id));
  } else {
    let slug = slugify(d.name) || 'product';
    if (await db.query.products.findFirst({ where: eq(schema.products.slug, slug) })) slug = `${slug}-${Date.now().toString(36)}`;
    const stock = d.initialStock ?? 0;
    const [row] = await db.insert(schema.products).values({ ...values, slug, stock }).returning();
    id = row.id;
    if (stock) await db.insert(schema.inventoryMovements).values({ productId: id, delta: stock, reason: 'restock', note: 'Opening stock', stockAfter: stock, createdBy: admin.email });
  }
  revalidatePath('/', 'layout');
  redirect(`/admin/products?saved=${id}`);
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get('id'));
  // keep order history intact: deactivate instead of deleting when it was ever sold
  const sold = await db.select({ id: schema.orderItems.id }).from(schema.orderItems).where(eq(schema.orderItems.productId, id)).limit(1);
  if (sold.length) await db.update(schema.products).set({ active: false }).where(eq(schema.products.id, id));
  else await db.delete(schema.products).where(eq(schema.products.id, id));
  revalidatePath('/', 'layout');
  redirect('/admin/products');
}

/* ---------------- inventory ---------------- */
export async function adjustStock(_: AdminState, fd: FormData): Promise<AdminState> {
  const admin = await requireAdmin();
  const p = z.object({
    productId: z.coerce.number().int().positive(),
    delta: z.coerce.number().int().min(-10000).max(10000).refine((n) => n !== 0, 'Change cannot be 0'),
    reason: z.enum(['restock', 'adjust', 'damage', 'return']),
    note: z.string().trim().max(200).optional(),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const { productId, delta, reason, note } = p.data;
  const upd = await db.update(schema.products).set({ stock: sql`${schema.products.stock} + ${delta}` })
    .where(and(eq(schema.products.id, productId), sql`${schema.products.stock} + ${delta} >= 0`)).returning({ stock: schema.products.stock });
  if (!upd.length) return { error: 'Stock cannot go below zero.' };
  await db.insert(schema.inventoryMovements).values({ productId, delta, reason, note: note || null, stockAfter: upd[0].stock, createdBy: admin.email });
  revalidatePath('/admin/inventory');
  return { ok: true, message: `Stock is now ${upd[0].stock}` };
}

/* ---------------- orders ---------------- */
export async function updateOrder(fd: FormData) {
  const admin = await requireAdmin();
  const id = Number(fd.get('id'));
  const status = String(fd.get('status'));
  const paymentStatus = String(fd.get('paymentStatus') ?? '');
  if (!ORDER_STATUSES.includes(status as never)) return;
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, id), with: { items: true } });
  if (!order) return;
  await db.transaction(async (tx) => {
    // cancelling puts stock back; un-cancelling takes it again
    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const i of order.items) if (i.productId) {
        const [p] = await tx.update(schema.products).set({ stock: sql`${schema.products.stock} + ${i.qty}` }).where(eq(schema.products.id, i.productId)).returning({ stock: schema.products.stock });
        if (p) await tx.insert(schema.inventoryMovements).values({ productId: i.productId, delta: i.qty, reason: 'cancel', note: order.code, stockAfter: p.stock, createdBy: admin.email });
      }
    }
    const set: Partial<typeof schema.orders.$inferInsert> = { status };
    if (['unpaid', 'pending', 'paid', 'failed'].includes(paymentStatus)) set.paymentStatus = paymentStatus;
    if (status === 'delivered' && order.paymentMethod === 'cod') set.paymentStatus = 'paid';
    await tx.update(schema.orders).set(set).where(eq(schema.orders.id, id));
  });
  revalidatePath('/admin', 'layout');
}

/* ---------------- repairs & projects ---------------- */
export async function updateRepair(fd: FormData) {
  await requireAdmin();
  const status = String(fd.get('status'));
  if (!REPAIR_STATUSES.includes(status as never)) return;
  const quote = fd.get('quote') === '' ? null : Number(fd.get('quote'));
  await db.update(schema.repairs).set({
    status, quote: Number.isFinite(quote) ? quote : null, techNotes: String(fd.get('techNotes') ?? '').slice(0, 1000) || null, updatedAt: new Date(),
    ...(fd.has('vehicle') ? { vehicle: String(fd.get('vehicle') ?? '').trim().slice(0, 120) || null } : {}),
  }).where(eq(schema.repairs.id, Number(fd.get('id'))));
  revalidatePath('/admin', 'layout');
}

export async function updateProject(fd: FormData) {
  await requireAdmin();
  let status = String(fd.get('status'));
  if (!PROJECT_STATUSES.includes(status as never)) return;
  const quote = fd.get('quote') === '' ? null : Number(fd.get('quote'));
  if (quote != null && Number.isFinite(quote) && ['submitted', 'reviewing'].includes(status)) status = 'quoted';
  await db.update(schema.projects).set({
    status, quote: Number.isFinite(quote) ? quote : null, adminNotes: String(fd.get('adminNotes') ?? '').slice(0, 2000) || null, updatedAt: new Date(),
  }).where(eq(schema.projects.id, Number(fd.get('id'))));
  revalidatePath('/admin', 'layout');
}

/* ---------------- reviews & messages ---------------- */
export async function moderateReview(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get('id'));
  const op = String(fd.get('op'));
  if (op === 'delete') await db.delete(schema.reviews).where(eq(schema.reviews.id, id));
  else await db.update(schema.reviews).set({ hidden: op === 'hide' }).where(eq(schema.reviews.id, id));
  revalidatePath('/', 'layout');
}

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  await db.delete(schema.messages).where(eq(schema.messages.id, Number(fd.get('id'))));
  revalidatePath('/admin/messages');
}

/* ---------------- Q&A, complaints ---------------- */
export async function answerQuestion(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get('id'));
  const op = String(fd.get('op') ?? 'answer');
  if (op === 'delete') await db.delete(schema.questions).where(eq(schema.questions.id, id));
  else if (op === 'hide' || op === 'show') await db.update(schema.questions).set({ hidden: op === 'hide' }).where(eq(schema.questions.id, id));
  else {
    const answer = String(fd.get('answer') ?? '').trim().slice(0, 2000);
    await db.update(schema.questions).set({ answer: answer || null, answeredAt: answer ? new Date() : null }).where(eq(schema.questions.id, id));
  }
  revalidatePath('/', 'layout');
}

export async function updateComplaint(fd: FormData) {
  await requireAdmin();
  const status = String(fd.get('status'));
  if (!COMPLAINT_STATUSES.includes(status as never)) return;
  await db.update(schema.complaints).set({ status, reply: String(fd.get('reply') ?? '').trim().slice(0, 2000) || null, updatedAt: new Date() })
    .where(eq(schema.complaints.id, Number(fd.get('id'))));
  revalidatePath('/admin/complaints');
}

/* ---------------- offers ---------------- */
const OfferInput = z.object({
  id: optInt,
  title: z.string().trim().min(3).max(120),
  summary: z.string().trim().max(300),
  body: z.string().trim().max(6000),
  theme: z.enum(['forest', 'ember', 'bark']),
  outlet: z.string().trim().min(2).max(80),
  terms: z.string().max(3000),
  productIds: z.string().max(400),
  startsAt: z.string().min(8),
  endsAt: z.string().min(8),
  active: z.preprocess((v) => v === 'on', z.boolean()),
  keepBanner: z.string().max(200).optional(),
});

export async function saveOffer(_: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const parsed = OfferInput.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: `${parsed.error.issues[0].path.join('.')}: ${parsed.error.issues[0].message}` };
  const d = parsed.data;
  const startsAt = new Date(d.startsAt);
  const endsAt = new Date(d.endsAt);
  if (Number.isNaN(+startsAt) || Number.isNaN(+endsAt) || endsAt <= startsAt) return { error: 'The end date must be after the start date.' };
  let banner = d.keepBanner && /^\/uploads\/[\w.-]+$/.test(d.keepBanner) ? d.keepBanner : null;
  try {
    const f = fd.get('banner');
    if (f instanceof File && f.size > 0) { const s = await saveUpload(f, ['image']); if (s) banner = s.url; }
  } catch (e) { return { error: (e as Error).message }; }
  const values = {
    title: d.title, summary: d.summary, body: d.body, theme: d.theme, outlet: d.outlet, banner, startsAt, endsAt, active: d.active,
    terms: d.terms.split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 20),
    productIds: [...new Set(d.productIds.split(/[\s,]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 40),
  };
  if (d.id) await db.update(schema.offers).set(values).where(eq(schema.offers.id, d.id));
  else {
    let slug = slugify(d.title) || 'offer';
    if (await db.query.offers.findFirst({ where: eq(schema.offers.slug, slug) })) slug = `${slug}-${Date.now().toString(36)}`;
    await db.insert(schema.offers).values({ ...values, slug });
  }
  revalidatePath('/', 'layout');
  redirect('/admin/offers?saved=1');
}

export async function deleteOffer(fd: FormData) {
  await requireAdmin();
  await db.delete(schema.offers).where(eq(schema.offers.id, Number(fd.get('id'))));
  revalidatePath('/', 'layout');
  redirect('/admin/offers');
}
