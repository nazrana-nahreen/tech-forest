import 'server-only';
import { headers } from 'next/headers';

export const captchaOn = () => !!process.env.TURNSTILE_SECRET_KEY;

/** Verifies a Cloudflare Turnstile token. Always passes when Turnstile is not configured. */
export async function verifyCaptcha(token: FormDataEntryValue | null): Promise<boolean> {
  if (!captchaOn()) return true;
  if (typeof token !== 'string' || !token) return false;
  const h = await headers();
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
  const ip = h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (ip) body.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body, signal: AbortSignal.timeout(8000) });
    const j = (await r.json()) as { success?: boolean };
    return !!j.success;
  } catch {
    return false;
  }
}
