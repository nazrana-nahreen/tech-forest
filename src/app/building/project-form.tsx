'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { useActionState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { requestProject, type ReqState } from '@/app/actions/requests';
import { LEVELS, PROJECT_KINDS } from '@/lib/utils';

export function ProjectForm({ kind, institution, level }: { kind?: string; institution: string; level: string }) {
  const tr = useT();
  const [state, action, pending] = useActionState<ReqState, FormData>(requestProject, null);
  if (state?.ok) {
    return (
      <div className="card grid place-items-center p-10 text-center">
        <CheckCircle2 className="size-11 text-forest" />
        <h3 className="mt-4 text-3xl font-bold text-forest"><T>Request received!</T></h3>
        <p className="mt-2 rounded-2xl bg-sand px-5 py-2 font-display text-3xl font-bold tracking-wider text-ember">{state.code}</p>
        <p className="mt-4 max-w-sm text-sm text-muted"><T>We’ll review it and post a quote in your portal, usually within 1–2 days.</T></p>
        <Link href="/account/quote" className="btn btn-forest mt-6"><T>See my projects</T></Link>
      </div>
    );
  }
  return (
    <form action={action} className="card space-y-4 p-5">
      <label className="label"><T>Project title</T><input name="title" required minLength={4} maxLength={100} placeholder={tr("e.g. Obstacle-avoiding delivery drone")} className="field" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label"><T>Type</T>
          <select name="kind" defaultValue={kind ?? 'drone'} className="field">{PROJECT_KINDS.map((k) => <option key={k.id} value={k.id}>{tr(k.name)}</option>)}</select>
        </label>
        <label className="label"><T>Level</T>
          <select name="level" defaultValue={level || 'university'} className="field">{LEVELS.map((l) => <option key={l.id} value={l.id}>{tr(l.name)}</option>)}</select>
        </label>
      </div>
      <label className="label"><T>School / college / university</T><input name="institution" defaultValue={institution} maxLength={120} className="field" /></label>
      <label className="label"><T>Describe your project</T><textarea name="description" required minLength={20} maxLength={3000} placeholder={tr("What should it do? Any required parts, sensors, size or software? What does your teacher/supervisor expect?")} className="field !min-h-36" /></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="label"><T>Budget (৳)</T><input name="budget" type="number" min={0} step={100} placeholder={tr("Optional")} className="field" /></label>
        <label className="label"><T>Deadline</T><input name="deadline" type="date" min={new Date().toISOString().slice(0, 10)} className="field" /></label>
        <label className="label"><T>Team size</T><input name="teamSize" type="number" min={1} max={20} placeholder="1" className="field" /></label>
      </div>
      <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" name="needsReport" className="size-4 accent-[var(--color-forest)]" /> <T>I also need help with the project report / documentation</T></label>
      {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert"><T>{state.error}</T></p>}
      <button className="btn btn-ember w-full" disabled={pending}><T>{pending ? 'Sending…' : 'Submit project request'}</T></button>
    </form>
  );
}
