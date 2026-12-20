'use client';
import { T } from '@/components/lang';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { changePayment } from '@/app/actions/orders';

export function PaymentActions({ code, online }: { code: string; online: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const go = (to: 'online' | 'cod') => start(async () => {
    const r = await changePayment(code, to);
    if (r.error) return setError(r.error);
    if (r.redirect?.startsWith('http')) window.location.href = r.redirect;
    else if (r.redirect) { router.replace(r.redirect); router.refresh(); }
  });
  return (
    <div className="flex flex-wrap items-center gap-2">
      {online && <button onClick={() => go('online')} disabled={pending} className="btn btn-ember btn-sm"><T>Try payment again</T></button>}
      <button onClick={() => go('cod')} disabled={pending} className="btn btn-forest btn-sm"><T>Switch to cash on delivery</T></button>
      {error && <p className="w-full text-sm text-red-700" role="alert"><T>{error}</T></p>}
    </div>
  );
}
