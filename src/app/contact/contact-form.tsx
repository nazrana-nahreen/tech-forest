'use client';
import { T } from '@/components/lang';
import { useActionState } from 'react';
import { sendMessage, type ReqState } from '@/app/actions/requests';

export function ContactForm() {
  const [state, action, pending] = useActionState<ReqState, FormData>(sendMessage, null);
  if (state?.ok) return <div className="card grid place-items-center p-10 text-center"><p className="font-display text-3xl font-bold text-forest"><T>Message sent 🌿</T></p><p className="mt-2 text-muted"><T>We’ll get back to you soon.</T></p></div>;
  return (
    <form action={action} className="card space-y-4 self-start p-5">
      <label className="label"><T>Name</T><input name="name" required minLength={2} maxLength={80} className="field" /></label>
      <label className="label"><T>Email</T><input name="email" type="email" required className="field" /></label>
      <label className="label"><T>Message</T><textarea name="message" required minLength={5} maxLength={2000} className="field !min-h-40" /></label>
      {state?.error && <p className="text-sm text-red-700" role="alert"><T>{state.error}</T></p>}
      <button className="btn btn-ember w-full" disabled={pending}><T>{pending ? 'Sending…' : 'Send message'}</T></button>
    </form>
  );
}
