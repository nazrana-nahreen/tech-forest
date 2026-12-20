'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { requestProject, type ReqState } from '@/app/actions/requests';
import { LEVELS, PROJECT_KINDS } from '@/lib/utils';

export function ProjectForm({ kind, institution, level }: { kind?: string; institution: string; level: string }) {
  const [state, action, pending] = useActionState<ReqState, FormData>(requestProject, null);
  if (state?.ok) {
    return (
      <div className="card grid place-items-center p-10 text-center">
        <CheckCircle2 className="size-11 text-forest" />
        <h3 className="mt-4 text-3xl font-bold text-forest">Request received!</h3>
        <p className="mt-2 rounded-2xl bg-sand px-5 py-2 font-display text-3xl font-bold tracking-wider text-ember">{state.code}</p>
        <p className="mt-4 max-w-sm text-sm text-muted">We’ll review it and post a quote in your portal, usually within 1–2 days.</p>
        <Link href="/account/quote" className="btn btn-forest mt-6">See my projects</Link>
      </div>
    );
  }
  return (
    <form action={action} className="card space-y-4 p-5">
      <label className="label">Project title<input name="title" required minLength={4} maxLength={100} placeholder="e.g. Obstacle-avoiding delivery drone" className="field" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label">Type
          <select name="kind" defaultValue={kind ?? 'drone'} className="field">{PROJECT_KINDS.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select>
        </label>
        <label className="label">Level
          <select name="level" defaultValue={level || 'university'} className="field">{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
        </label>
      </div>
      <label className="label">School / college / university<input name="institution" defaultValue={institution} maxLength={120} className="field" /></label>
      <label className="label">Describe your project<textarea name="description" required minLength={20} maxLength={3000} placeholder="What should it do? Any required parts, sensors, size or software? What does your teacher/supervisor expect?" className="field !min-h-36" /></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="label">Budget (৳)<input name="budget" type="number" min={0} step={100} placeholder="Optional" className="field" /></label>
        <label className="label">Deadline<input name="deadline" type="date" min={new Date().toISOString().slice(0, 10)} className="field" /></label>
        <label className="label">Team size<input name="teamSize" type="number" min={1} max={20} placeholder="1" className="field" /></label>
      </div>
      <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" name="needsReport" className="size-4 accent-[var(--color-forest)]" /> I also need help with the project report / documentation</label>
      {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>}
      <button className="btn btn-ember w-full" disabled={pending}>{pending ? 'Sending…' : 'Submit project request'}</button>
    </form>
  );
}
