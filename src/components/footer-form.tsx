'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useActionState } from 'react';
import { sendMessage, type ReqState } from '@/app/actions/requests';

/** Short message form in the footer. The contact page has its own, so there it shows a link instead. */
export function FooterForm() {
  const tr = useT();
  const pathname = usePathname();
  const [state, action, pending] = useActionState<ReqState, FormData>(sendMessage, null);
  if (pathname === '/contact') return <p className="text-[13.5px] text-cream/85"><T>Questions about a repair?</T> <Link href="/servicing#book" className="font-semibold text-amber hover:underline"><T>Book a free diagnosis</T></Link></p>;
  if (state?.ok) return <p className="bg-cream/10 p-4 text-sm"><T>Message sent. We’ll get back to you soon.</T></p>;
  const field = 'w-full border-0 bg-white px-2.5 py-1.5 text-[16px] text-ink placeholder:text-muted sm:text-[13px]';
  return (
    <form action={action} className="space-y-1.5 bg-cream/15 p-2">
      <input name="name" required minLength={2} maxLength={80} placeholder={tr("Name")} aria-label={tr("Name")} autoComplete="name" className={field} />
      <input name="email" type="email" required maxLength={120} placeholder={tr("Email")} aria-label={tr("Email")} autoComplete="email" className={field} />
      <textarea name="message" required minLength={5} maxLength={2000} rows={3} placeholder={tr("Message")} aria-label={tr("Message")} className={`${field} block resize-none`} />
      {state?.error && <p className="text-xs text-amber" role="alert"><T>{state.error}</T></p>}
      <button disabled={pending} className="h-8 w-full bg-ember text-[12.5px] font-bold uppercase text-white transition hover:bg-ember-dark disabled:opacity-60"><T>{pending ? 'Sending…' : 'Send'}</T></button>
    </form>
  );
}
