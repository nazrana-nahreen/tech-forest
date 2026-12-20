import 'server-only';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { and, desc, eq, gte, isNull } from 'drizzle-orm';
import { db, schema } from './db';
import { sendSms, smsConfigured } from './sms';

type Purpose = 'signup' | 'reset';
const TTL_MS = 5 * 60_000;
const RESEND_MS = 60_000;
const PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

const hash = (phone: string, code: string) =>
  createHash('sha256').update(`${process.env.BETTER_AUTH_SECRET ?? ''}:${phone}:${code}`).digest('hex');

export type OtpSend = { ok: true; devCode?: string; wait: number } | { ok: false; error: string; wait?: number };

/** Creates and texts a 6-digit code. Limits: one per minute, five per hour per number. */
export async function sendOtp(phone: string, purpose: Purpose): Promise<OtpSend> {
  const t = schema.phoneOtps;
  const recent = await db.select().from(t)
    .where(and(eq(t.phone, phone), eq(t.purpose, purpose), gte(t.createdAt, new Date(Date.now() - 3_600_000))))
    .orderBy(desc(t.createdAt));
  if (recent[0] && Date.now() - recent[0].createdAt.getTime() < RESEND_MS) {
    const wait = Math.ceil((RESEND_MS - (Date.now() - recent[0].createdAt.getTime())) / 1000);
    return { ok: false, error: `Please wait ${wait}s before asking for a new code.`, wait };
  }
  if (recent.length >= PER_HOUR) return { ok: false, error: 'Too many codes for this number. Try again in an hour.' };

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  try {
    await sendSms(phone, `(Tech Forest): Your OTP is ${code}. It expires in 5 minutes. Do not share it with anyone.`);
  } catch (e) {
    console.error(e);
    return { ok: false, error: 'Could not send the SMS right now. Please try again shortly.' };
  }
  await db.insert(t).values({ phone, purpose, codeHash: hash(phone, code), expiresAt: new Date(Date.now() + TTL_MS) });
  const dev = !smsConfigured() && process.env.NODE_ENV !== 'production';
  return { ok: true, wait: RESEND_MS / 1000, ...(dev ? { devCode: code } : {}) };
}

/** Checks the latest unused code. Each wrong try counts; after five the code is dead. */
export async function checkOtp(phone: string, purpose: Purpose, code: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const t = schema.phoneOtps;
  const [row] = await db.select().from(t)
    .where(and(eq(t.phone, phone), eq(t.purpose, purpose), isNull(t.usedAt)))
    .orderBy(desc(t.createdAt)).limit(1);
  if (!row || row.expiresAt < new Date()) return { ok: false, error: 'The code has expired. Ask for a new one.' };
  if (row.attempts >= MAX_ATTEMPTS) return { ok: false, error: 'Too many wrong tries. Ask for a new code.' };
  const a = Buffer.from(row.codeHash, 'hex');
  const b = Buffer.from(hash(phone, String(code).trim()), 'hex');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await db.update(t).set({ attempts: row.attempts + 1 }).where(eq(t.id, row.id));
    return { ok: false, error: `Wrong code. ${MAX_ATTEMPTS - row.attempts - 1} tries left.` };
  }
  await db.update(t).set({ usedAt: new Date() }).where(eq(t.id, row.id));
  return { ok: true };
}
