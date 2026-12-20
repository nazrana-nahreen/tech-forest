'use server';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { PREVIEW_ERROR, isPreview } from '@/lib/preview';
import { makeCode, pickupFee } from '@/lib/codes';
import { DISTRICTS, PICKUP_SLOTS, bdPhone } from '@/lib/utils';

export type ReqState = { ok?: boolean; error?: string; code?: string } | null;
const phone = z.string().transform((s, ctx) => bdPhone(s) ?? (ctx.addIssue({ code: 'custom', message: 'Enter a valid mobile number (01XXXXXXXXX)' }), z.NEVER));
const optEmail = z.union([z.literal(''), z.email('Enter a valid email or leave it empty').max(120)]).optional().transform((v) => (v || '').toLowerCase());

/* ---------------- Servicing: repair booking ---------------- */
const Repair = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: optEmail,
  phone,
  device: z.enum(['mobile', 'laptop', 'desktop']),
  brand: z.string().trim().min(1, 'Enter the brand').max(40),
  model: z.string().trim().min(1, 'Enter the model').max(60),
  serviceId: z.coerce.number().int().positive().optional().or(z.literal('').transform(() => undefined)),
  issue: z.string().trim().min(10, 'Describe the problem in a few words (10+ characters)').max(1000),
  preferredDate: z.string().trim().max(20).optional(),
  dropoff: z.enum(['walk-in', 'home-pickup']),
  pickupAddress: z.string().trim().max(300).optional(),
  pickupDistrict: z.string().trim().max(40).optional(),
  pickupSlot: z.string().trim().max(40).optional(),
  orderCode: z.string().trim().toUpperCase().max(20).optional(),
}).refine((d) => d.dropoff !== 'home-pickup' || ((d.pickupAddress?.length ?? 0) >= 5 && (DISTRICTS as readonly string[]).includes(d.pickupDistrict ?? '')), {
  message: 'For home pickup, enter the full pickup address and district', path: ['pickupAddress'],
}).refine((d) => d.dropoff !== 'home-pickup' || (PICKUP_SLOTS as readonly string[]).includes(d.pickupSlot ?? ''), { message: 'Choose a pickup time slot', path: ['pickupSlot'] })
  .refine((d) => d.dropoff !== 'home-pickup' || !!d.preferredDate, { message: 'Choose a pickup date', path: ['preferredDate'] });

export async function bookRepair(_: ReqState, fd: FormData): Promise<ReqState> {
  if (isPreview) return { error: PREVIEW_ERROR };
  const parsed = Repair.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.serviceId) {
    const svc = await db.query.services.findFirst({ where: eq(schema.services.id, d.serviceId) });
    if (!svc || svc.device !== d.device) return { error: 'Pick a service for the selected device.' };
  }
  const user = await getUser();
  const code = makeCode('RP');
  const pickup = d.dropoff === 'home-pickup';
  await db.insert(schema.repairs).values({
    name: d.name, email: d.email, phone: d.phone, device: d.device, brand: d.brand, model: d.model, serviceId: d.serviceId, issue: d.issue,
    code, userId: user?.id ?? null, preferredDate: d.preferredDate || null, dropoff: d.dropoff, orderCode: d.orderCode || null,
    status: pickup ? 'pickup-scheduled' : 'received',
    ...(pickup ? { pickupAddress: d.pickupAddress, pickupDistrict: d.pickupDistrict, pickupSlot: d.pickupSlot, pickupFee: pickupFee() } : {}),
  });
  revalidatePath('/account', 'layout');
  return { ok: true, code };
}

/* ---------------- Building: student project request ---------------- */
const Project = z.object({
  title: z.string().trim().min(4, 'Give your project a short title').max(100),
  kind: z.enum(['drone', 'robotics', 'iot', 'science', 'electronics', 'software']),
  level: z.enum(['school', 'college', 'university']),
  institution: z.string().trim().max(120).optional(),
  description: z.string().trim().min(20, 'Tell us a bit more about the project (20+ characters)').max(3000),
  budget: z.coerce.number().int().min(0).max(10_000_000).optional().or(z.literal('').transform(() => undefined)),
  deadline: z.string().trim().max(20).optional(),
  teamSize: z.coerce.number().int().min(1).max(20).optional().or(z.literal('').transform(() => undefined)),
  needsReport: z.preprocess((v) => v === 'on' || v === 'true', z.boolean()),
});

export async function requestProject(_: ReqState, fd: FormData): Promise<ReqState> {
  if (isPreview) return { error: PREVIEW_ERROR };
  const user = await getUser();
  if (!user) return { error: 'Please log in to your student account first.' };
  const parsed = Project.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const code = makeCode('PJ');
  await db.insert(schema.projects).values({
    ...d, code, userId: user.id, institution: d.institution || user.institution || null, deadline: d.deadline || null,
  });
  revalidatePath('/account', 'layout');
  return { ok: true, code };
}

/** Student accepts the quote (moves quoted → in-progress) */
export async function acceptQuote(code: string) {
  const user = await getUser();
  if (!user) return { error: 'Sign in first' };
  const res = await db.update(schema.projects).set({ status: 'in-progress', updatedAt: new Date() })
    .where(and(eq(schema.projects.code, String(code)), eq(schema.projects.userId, user.id), eq(schema.projects.status, 'quoted'))).returning();
  revalidatePath('/account', 'layout');
  return res.length ? { ok: true } : { error: 'Quote not found' };
}

/* ---------------- Contact ---------------- */
const Contact = z.object({ name: z.string().trim().min(2).max(80), email: z.email().max(120), message: z.string().trim().min(5).max(2000) });
export async function sendMessage(_: ReqState, fd: FormData): Promise<ReqState> {
  if (isPreview) return { error: PREVIEW_ERROR };
  const parsed = Contact.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: 'Please fill in your name, a valid email and a message.' };
  await db.insert(schema.messages).values(parsed.data);
  return { ok: true };
}

/* ---------------- Tracking ---------------- */
export type TrackResult =
  | { kind: 'order'; code: string; status: string; paymentStatus: string; total: number; createdAt: string; items: { name: string; qty: number }[] }
  | { kind: 'repair'; code: string; status: string; dropoff: string; device: string; model: string; quote: number | null; techNotes: string | null; createdAt: string }
  | { kind: 'project'; code: string; status: string; title: string; quote: number | null; adminNotes: string | null; createdAt: string };

export async function track(_: unknown, fd: FormData): Promise<{ error?: string; result?: TrackResult } | null> {
  const code = String(fd.get('code') ?? '').trim().toUpperCase();
  const contact = String(fd.get('email') ?? '').trim().toLowerCase();
  const ph = bdPhone(contact);
  const email = contact;
  if (!/^(TF|RP|PJ)-[A-Z0-9]{6,12}$/.test(code)) return { error: 'Enter a valid code like TF-XXXXXXXX, RP-XXXXXXXX or PJ-XXXXXXXX.' };
  const nope = { error: 'No match. Check the code and the mobile number or email you used.' };
  if (code.startsWith('TF')) {
    const o = await db.query.orders.findFirst({ where: eq(schema.orders.code, code), with: { items: true } });
    if (!o || !contact || (o.email !== email && o.phone !== ph)) return nope;
    return { result: { kind: 'order', code, status: o.status, paymentStatus: o.paymentStatus, total: o.total, createdAt: o.createdAt.toISOString(), items: o.items.map((i) => ({ name: i.name, qty: i.qty })) } };
  }
  if (code.startsWith('RP')) {
    const r = await db.query.repairs.findFirst({ where: eq(schema.repairs.code, code) });
    if (!r || !contact || (r.email !== email && r.phone !== ph)) return nope;
    return { result: { kind: 'repair', code, status: r.status, dropoff: r.dropoff, device: r.device, model: `${r.brand} ${r.model}`, quote: r.quote, techNotes: r.techNotes, createdAt: r.createdAt.toISOString() } };
  }
  const p = await db.select({ p: schema.projects, email: schema.user.email, phone: schema.user.phone }).from(schema.projects)
    .innerJoin(schema.user, eq(schema.projects.userId, schema.user.id)).where(eq(schema.projects.code, code));
  if (!p.length || !contact || (p[0].email.toLowerCase() !== email && p[0].phone !== ph)) return nope;
  const x = p[0].p;
  return { result: { kind: 'project', code, status: x.status, title: x.title, quote: x.quote, adminNotes: x.adminNotes, createdAt: x.createdAt.toISOString() } };
}
