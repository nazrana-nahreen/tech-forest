import 'server-only';
import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { randomBytes } from 'node:crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, schema } from './db';
import { isPreview } from './preview';
import { publicUrl } from './site-url';

export const auth = betterAuth({
  baseURL: publicUrl(),
  // a preview has no accounts to protect; a real deployment must set BETTER_AUTH_SECRET
  ...(isPreview && !process.env.BETTER_AUTH_SECRET ? { secret: randomBytes(32).toString('hex') } : {}),
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
  }),
  emailAndPassword: { enabled: true, minPasswordLength: 8, autoSignIn: true },
  // in development any localhost port may be used (e.g. 3000 / 3001)
  trustedOrigins: process.env.NODE_ENV === 'production' ? [] : ['http://localhost:*', 'http://127.0.0.1:*'],
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'customer', input: false },
      phone: { type: 'string', required: false, input: false },
      phoneVerified: { type: 'boolean', required: false, defaultValue: false, input: false },
      institution: { type: 'string', required: false, input: false },
      level: { type: 'string', required: false, input: false },
      district: { type: 'string', required: false, input: false },
      className: { type: 'string', required: false, input: false },
      studentId: { type: 'string', required: false, input: false },
    },
  },
  session: { expiresIn: 60 * 60 * 24 * 14, cookieCache: { enabled: true, maxAge: 60 * 5 } },
  rateLimit: { enabled: true, window: 60, max: 30 },
  // Sign up and sign in only go through our server actions (OTP + bot check),
  // so the raw HTTP endpoints are closed. Server calls via auth.api have no request object.
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.request && (ctx.path === '/sign-up/email' || ctx.path === '/sign-in/email')) {
        throw new APIError('FORBIDDEN', { message: 'Please use the sign in page.' });
      }
    }),
  },
  plugins: [nextCookies()],
});

export type SessionUser = {
  id: string; name: string; email: string; role: string;
  phone?: string | null; phoneVerified?: boolean | null; institution?: string | null; level?: string | null;
  district?: string | null; className?: string | null; studentId?: string | null;
};

/** Accounts created with a phone only get a placeholder address that is never shown. */
export const PHONE_EMAIL_DOMAIN = '@phone.techforest.local';
export const realEmail = (e?: string | null) => (e && !e.endsWith(PHONE_EMAIL_DOMAIN) ? e : '');

export async function getUser(): Promise<SessionUser | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  return (s?.user as SessionUser | undefined) ?? null;
}

export async function requireUser(next = '/account'): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect(`/account/login?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireAdmin(): Promise<SessionUser> {
  const u = await requireUser('/admin');
  if (u.role !== 'admin') redirect('/account');
  return u;
}
