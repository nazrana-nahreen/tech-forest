'use server';
import { and, eq, ne } from 'drizzle-orm';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { isAPIError } from 'better-auth/api';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { auth, getUser, PHONE_EMAIL_DOMAIN, requireUser } from '@/lib/auth';
import { checkOtp, sendOtp } from '@/lib/otp';
import { verifyCaptcha } from '@/lib/captcha';
import { makeCode } from '@/lib/codes';
import { bdPhone, COMPLAINT_TOPICS, DISTRICTS } from '@/lib/utils';

export type AuthState = { ok?: boolean; error?: string; message?: string; step?: 'otp'; devCode?: string; wait?: number; redirect?: string } | null;

const phoneField = z.string().transform((s, ctx) => {
  const p = bdPhone(s);
  if (!p) { ctx.addIssue({ code: 'custom', message: 'Enter a valid mobile number (01XXXXXXXXX)' }); return z.NEVER; }
  return p;
});
const password = z.string().min(8, 'Password needs at least 8 characters').max(100);
const district = z.enum(DISTRICTS, { message: 'Choose your district' });
const optText = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);

const SignUp = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  phone: phoneField,
  email: z.union([z.literal(''), z.email('Enter a valid email or leave it empty').max(120)]).optional(),
  password,
  confirm: z.string(),
  district,
  student: z.preprocess((v) => v === 'on' || v === 'true', z.boolean()),
  institution: optText(140),
  level: z.enum(['school', 'college', 'university']).optional().or(z.literal('').transform(() => undefined)),
  className: optText(60),
  studentId: optText(40),
}).refine((d) => d.password === d.confirm, { message: 'The two passwords do not match', path: ['confirm'] })
  .refine((d) => !d.student || (d.institution && d.level), { message: 'Students: enter your institution and level', path: ['institution'] });

async function checkUnique(phone: string, email: string | null) {
  const byPhone = await db.query.user.findFirst({ where: eq(schema.user.phone, phone) });
  if (byPhone) return 'This mobile number already has an account. Please log in.';
  if (email && await db.query.user.findFirst({ where: eq(schema.user.email, email) })) return 'This email already has an account. Please log in.';
  return null;
}

/** Step 1 of sign up: check the form and text an OTP to the phone. */
export async function startSignUp(_: AuthState, fd: FormData): Promise<AuthState> {
  const parsed = SignUp.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (fd.get('resend') !== '1' && !(await verifyCaptcha(fd.get('cf-turnstile-response')))) return { error: 'Please complete the bot check.' };
  const d = parsed.data;
  const dup = await checkUnique(d.phone, d.email ? d.email.toLowerCase() : null);
  if (dup) return { error: dup };
  const r = await sendOtp(d.phone, 'signup');
  if (!r.ok) return { error: r.error, step: fd.get('resend') === '1' ? 'otp' : undefined, wait: r.wait };
  return { ok: true, step: 'otp', devCode: r.devCode, wait: r.wait, message: `We sent a 6-digit code to ${d.phone}.` };
}

/** Step 2: verify the OTP, create the account and sign in. */
export async function finishSignUp(_: AuthState, fd: FormData): Promise<AuthState> {
  const parsed = SignUp.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message, step: 'otp' };
  const d = parsed.data;
  const code = String(fd.get('code') ?? '');
  if (!/^\d{6}$/.test(code)) return { error: 'Enter the 6-digit code from the SMS.', step: 'otp' };
  const email = d.email ? d.email.toLowerCase() : `${d.phone}${PHONE_EMAIL_DOMAIN}`;
  const dup = await checkUnique(d.phone, d.email ? email : null);
  if (dup) return { error: dup };
  const ok = await checkOtp(d.phone, 'signup', code);
  if (!ok.ok) return { error: ok.error, step: 'otp' };

  try {
    const res = await auth.api.signUpEmail({ body: { name: d.name, email, password: d.password }, headers: await headers() });
    await db.update(schema.user).set({
      role: d.student ? 'student' : 'customer', phone: d.phone, phoneVerified: true, district: d.district,
      institution: d.student ? d.institution : null, level: d.student ? d.level ?? null : null,
      className: d.student ? d.className : null, studentId: d.student ? d.studentId : null, updatedAt: new Date(),
    }).where(eq(schema.user.id, res.user.id));
  } catch (e) {
    console.error(e);
    return { error: isAPIError(e) ? e.message : 'Could not create the account. Please try again.' };
  }
  const next = String(fd.get('next') ?? '');
  return { ok: true, redirect: next.startsWith('/') && !next.startsWith('//') ? next : '/account' };
}

/** Log in with a mobile number or email + password. */
export async function logIn(_: AuthState, fd: FormData): Promise<AuthState> {
  const id = String(fd.get('id') ?? '').trim().toLowerCase();
  const pw = String(fd.get('password') ?? '');
  if (!id || !pw) return { error: 'Enter your mobile number (or email) and password.' };
  if (!(await verifyCaptcha(fd.get('cf-turnstile-response')))) return { error: 'Please complete the bot check.' };
  const phone = bdPhone(id);
  const u = phone
    ? await db.query.user.findFirst({ where: eq(schema.user.phone, phone) })
    : await db.query.user.findFirst({ where: eq(schema.user.email, id) });
  const fail = { error: 'Wrong mobile number / email or password.' };
  if (!u) return fail;
  try {
    await auth.api.signInEmail({ body: { email: u.email, password: pw, rememberMe: fd.get('remember') === 'on' }, headers: await headers() });
  } catch (e) {
    if (isAPIError(e) && e.status === 'TOO_MANY_REQUESTS') return { error: 'Too many tries. Please wait a minute.' };
    return fail;
  }
  const next = String(fd.get('next') ?? '');
  const safe = next.startsWith('/') && !next.startsWith('//') ? next : u.role === 'admin' ? '/admin' : '/account';
  return { ok: true, redirect: safe };
}

/** Forgotten password, step 1: text a code if the number has an account. */
export async function startReset(_: AuthState, fd: FormData): Promise<AuthState> {
  const phone = bdPhone(String(fd.get('phone') ?? ''));
  if (!phone) return { error: 'Enter a valid mobile number (01XXXXXXXXX)' };
  if (fd.get('resend') !== '1' && !(await verifyCaptcha(fd.get('cf-turnstile-response')))) return { error: 'Please complete the bot check.' };
  const u = await db.query.user.findFirst({ where: eq(schema.user.phone, phone) });
  const generic = { ok: true, step: 'otp' as const, message: `If ${phone} has an account, a 6-digit code is on its way.`, wait: 60 };
  if (!u) return generic;
  const r = await sendOtp(phone, 'reset');
  if (!r.ok) return { error: r.error, step: 'otp', wait: r.wait };
  return { ...generic, devCode: r.devCode };
}

/** Forgotten password, step 2: verify the code and set a new password. */
export async function finishReset(_: AuthState, fd: FormData): Promise<AuthState> {
  const phone = bdPhone(String(fd.get('phone') ?? ''));
  const code = String(fd.get('code') ?? '');
  const parsed = password.safeParse(fd.get('password'));
  if (!phone) return { error: 'Enter a valid mobile number.' };
  if (!parsed.success) return { error: parsed.error.issues[0].message, step: 'otp' };
  if (parsed.data !== fd.get('confirm')) return { error: 'The two passwords do not match', step: 'otp' };
  const u = await db.query.user.findFirst({ where: eq(schema.user.phone, phone) });
  const ok = await checkOtp(phone, 'reset', code);
  if (!ok.ok || !u) return { error: ok.ok ? 'The code has expired. Ask for a new one.' : ok.error, step: 'otp' };
  const ctx = await auth.$context;
  await ctx.internalAdapter.updatePassword(u.id, await ctx.password.hash(parsed.data));
  await ctx.internalAdapter.deleteUserSessions(u.id);
  return { ok: true, message: 'Password changed. You can log in now.', redirect: '/account/login?reset=1' };
}

/* ---------------- signed-in account pages ---------------- */
export type FormState = { ok?: boolean; error?: string; message?: string } | null;

const Profile = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.union([z.literal(''), z.email('Enter a valid email').max(120)]).optional(),
  district,
  student: z.preprocess((v) => v === 'on', z.boolean()),
  institution: optText(140),
  level: z.enum(['school', 'college', 'university']).optional().or(z.literal('').transform(() => undefined)),
  className: optText(60),
  studentId: optText(40),
});

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = Profile.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.student && (!d.institution || !d.level)) return { error: 'Students: enter your institution and level.' };
  const email = d.email ? d.email.toLowerCase() : null;
  if (email && email !== user.email) {
    const taken = await db.query.user.findFirst({ where: and(eq(schema.user.email, email), ne(schema.user.id, user.id)) });
    if (taken) return { error: 'That email belongs to another account.' };
  }
  await db.update(schema.user).set({
    name: d.name, district: d.district, updatedAt: new Date(),
    ...(email ? { email } : {}),
    ...(user.role === 'admin' ? {} : { role: d.student ? 'student' : 'customer' }),
    institution: d.student ? d.institution : null, level: d.student ? d.level ?? null : null,
    className: d.student ? d.className : null, studentId: d.student ? d.studentId : null,
  }).where(eq(schema.user.id, user.id));
  revalidatePath('/account', 'layout');
  return { ok: true, message: 'Profile saved.' };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const current = String(fd.get('current') ?? '');
  const next = password.safeParse(fd.get('password'));
  if (!next.success) return { error: next.error.issues[0].message };
  if (next.data !== fd.get('confirm')) return { error: 'The two new passwords do not match.' };
  try {
    await auth.api.changePassword({ body: { currentPassword: current, newPassword: next.data, revokeOtherSessions: true }, headers: await headers() });
  } catch {
    return { error: 'Your current password is not correct.' };
  }
  return { ok: true, message: 'Password changed. Other devices were signed out.' };
}

const Address = z.object({
  id: z.preprocess((v) => (v ? Number(v) : undefined), z.number().int().positive().optional()),
  label: z.string().trim().min(1).max(30),
  name: z.string().trim().min(2, 'Enter the receiver name').max(80),
  phone: phoneField,
  address: z.string().trim().min(5, 'Enter the full address').max(300),
  district,
  isDefault: z.preprocess((v) => v === 'on', z.boolean()),
});

export async function saveAddress(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = Address.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, ...d } = parsed.data;
  const a = schema.addresses;
  const count = (await db.select({ id: a.id }).from(a).where(eq(a.userId, user.id))).length;
  if (!id && count >= 10) return { error: 'You can keep up to 10 addresses.' };
  const makeDefault = d.isDefault || count === 0;
  if (makeDefault) await db.update(a).set({ isDefault: false }).where(eq(a.userId, user.id));
  if (id) await db.update(a).set({ ...d, isDefault: makeDefault }).where(and(eq(a.id, id), eq(a.userId, user.id)));
  else await db.insert(a).values({ ...d, isDefault: makeDefault, userId: user.id });
  revalidatePath('/account/address');
  return { ok: true, message: 'Address saved.' };
}

export async function deleteAddress(id: number) {
  const user = await requireUser();
  await db.delete(schema.addresses).where(and(eq(schema.addresses.id, Number(id)), eq(schema.addresses.userId, user.id)));
  revalidatePath('/account/address');
}

const Complaint = z.object({
  topic: z.enum(COMPLAINT_TOPICS.map((t) => t.id) as [string, ...string[]]),
  refCode: optText(20),
  subject: z.string().trim().min(4, 'Add a short subject').max(120),
  details: z.string().trim().min(15, 'Tell us what happened (15+ characters)').max(3000),
});

export type ComplaintState = { ok?: boolean; error?: string; message?: string; code?: string } | null;
export async function raiseComplaint(_: ComplaintState, fd: FormData): Promise<ComplaintState> {
  const user = await requireUser();
  const parsed = Complaint.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const code = makeCode('CP');
  await db.insert(schema.complaints).values({ ...parsed.data, refCode: parsed.data.refCode?.toUpperCase() ?? null, code, userId: user.id });
  revalidatePath('/account/complain');
  return { ok: true, code, message: `Complaint ${code} received. We will reply within 24 hours.` };
}

export async function currentUserForForms() {
  return getUser();
}

export async function logOut() {
  try { await auth.api.signOut({ headers: await headers() }); } catch { /* already signed out */ }
  revalidatePath('/', 'layout');
}
