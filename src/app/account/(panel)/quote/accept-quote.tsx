'use client';
import { useTransition } from 'react';
import { acceptQuote } from '@/app/actions/requests';

export function AcceptQuote({ code }: { code: string }) {
  const [pending, start] = useTransition();
  return <button disabled={pending} onClick={() => start(async () => { await acceptQuote(code); })} className="btn btn-forest btn-sm mt-3">{pending ? 'Accepting…' : 'Accept quote & start'}</button>;
}
