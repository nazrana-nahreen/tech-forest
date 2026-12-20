'use client';
import { T, useT } from '@/components/lang';
import { useActionState, useState, useTransition } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { changePassword, deleteAddress, raiseComplaint, saveAddress, updateProfile, type ComplaintState, type FormState } from '@/app/actions/account';
import { COMPLAINT_TOPICS, DISTRICTS } from '@/lib/utils';

function Msg({ s }: { s: FormState }) {
  if (!s) return null;
  return s.error
    ? <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"><T>{s.error}</T></p>
    : <p role="status" className="rounded-xl bg-forest/10 px-3 py-2 text-sm text-forest"><T>{s.message}</T></p>;
}

type Profile = { name: string; email: string; phone: string; district: string; student: boolean; institution: string; level: string; className: string; studentId: string };

export function EditForm({ p }: { p: Profile }) {
  const tr = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, null);
  const [student, setStudent] = useState(p.student);
  return (
    <form action={action} className="space-y-4 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label"><T>Full name</T><input name="name" required defaultValue={p.name} className="field" /></label>
        <label className="label"><T>Mobile (verified)</T><input value={p.phone} disabled className="field opacity-70" /></label>
        <label className="label"><T>Email (optional)</T><input name="email" type="email" defaultValue={p.email} className="field" /></label>
        <label className="label"><T>District</T>
          <select name="district" required defaultValue={p.district} className="field"><option value="">{tr("Choose…")}</option>{DISTRICTS.map((d) => <option key={d} value={d}>{tr(d)}</option>)}</select>
        </label>
      </div>
      <label className="flex items-center gap-3 rounded-2xl bg-sand/50 p-4 text-sm font-semibold">
        <input type="checkbox" name="student" checked={student} onChange={(e) => setStudent(e.target.checked)} className="size-5 accent-[var(--color-forest)]" /> <T>I’m a student</T>
      </label>
      <AnimatePresence initial={false}>
        {student && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="label sm:col-span-2"><T>School / college / university</T><input name="institution" defaultValue={p.institution} className="field" /></label>
              <label className="label"><T>Level</T>
                <select name="level" defaultValue={p.level} className="field"><option value="">{tr("Choose…")}</option><option value="school">{tr("School")}</option><option value="college">{tr("College")}</option><option value="university">{tr("University")}</option></select>
              </label>
              <label className="label"><T>Class / year</T><input name="className" defaultValue={p.className} className="field" /></label>
              <label className="label"><T>Student ID</T><input name="studentId" defaultValue={p.studentId} className="field" /></label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Msg s={state} />
      <button className="btn btn-ember" disabled={pending}><T>{pending ? 'Saving…' : 'Save changes'}</T></button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, null);
  return (
    <form action={action} key={state?.ok ? 'done' : 'form'} className="max-w-lg space-y-4 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
      <label className="label"><T>Current password</T><input name="current" type="password" required autoComplete="current-password" className="field" /></label>
      <label className="label"><T>New password</T><input name="password" type="password" required minLength={8} autoComplete="new-password" className="field" /></label>
      <label className="label"><T>Confirm new password</T><input name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field" /></label>
      <Msg s={state} />
      <button className="btn btn-ember" disabled={pending}><T>{pending ? 'Saving…' : 'Change password'}</T></button>
    </form>
  );
}

type Addr = { id: number; label: string; name: string; phone: string; address: string; district: string; isDefault: boolean };

export function Addresses({ list, defaults }: { list: Addr[]; defaults: { name: string; phone: string; district: string } }) {
  const [editing, setEditing] = useState<Addr | 'new' | null>(list.length ? null : 'new');
  const [pending, start] = useTransition();
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((a) => (
          <div key={a.id} className="rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
            <div className="flex items-center gap-2"><b><T>{a.label}</T></b>{a.isDefault && <span className="chip bg-forest/10 text-forest"><T>Default</T></span>}</div>
            <p className="mt-2 text-sm"><T>{a.name}</T> · {a.phone}</p>
            <p className="text-sm text-muted">{a.address}, {a.district}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => setEditing(a)} className="btn btn-outline btn-sm"><Pencil className="size-3.5" /> <T>Edit</T></button>
              <button disabled={pending} onClick={() => confirm('Delete this address?') && start(() => deleteAddress(a.id))} className="btn btn-sm text-red-700 hover:bg-red-50"><Trash2 className="size-3.5" /> <T>Delete</T></button>
            </div>
          </div>
        ))}
        {list.length < 10 && editing === null && (
          <button onClick={() => setEditing('new')} className="grid min-h-40 place-items-center rounded-3xl border-2 border-dashed border-bark/20 text-muted hover:border-ember hover:text-ember">
            <span className="flex items-center gap-2 font-semibold"><Plus className="size-5" /> <T>Add new address</T></span>
          </button>
        )}
      </div>
      {editing && <AddressForm key={editing === 'new' ? 'new' : editing.id} a={editing === 'new' ? null : editing} defaults={defaults} onClose={() => setEditing(null)} canClose={list.length > 0} />}
    </div>
  );
}

function AddressForm({ a, defaults, onClose, canClose }: { a: Addr | null; defaults: { name: string; phone: string; district: string }; onClose: () => void; canClose: boolean }) {
  const tr = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(async (s, fd) => {
    const r = await saveAddress(s, fd);
    if (r?.ok) onClose();
    return r;
  }, null);
  return (
    <form action={action} className="mt-6 space-y-4 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
      <div className="flex items-center justify-between"><h2 className="font-sans text-lg font-semibold"><T>{a ? 'Edit address' : 'New address'}</T></h2>{canClose && <button type="button" onClick={onClose} aria-label={tr("Close")}><X className="size-5" /></button>}</div>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="label"><T>Label</T><input name="label" required defaultValue={a?.label ?? 'Home'} maxLength={30} className="field" /></label>
        <label className="label"><T>Receiver name</T><input name="name" required defaultValue={a?.name ?? defaults.name} className="field" /></label>
        <label className="label"><T>Mobile</T><input name="phone" required defaultValue={a?.phone ?? defaults.phone} inputMode="tel" className="field" /></label>
        <label className="label sm:col-span-2"><T>Address</T><input name="address" required minLength={5} defaultValue={a?.address} placeholder={tr("House, road, area")} className="field" /></label>
        <label className="label"><T>District</T>
          <select name="district" required defaultValue={a?.district ?? defaults.district} className="field"><option value="">{tr("Choose…")}</option>{DISTRICTS.map((d) => <option key={d} value={d}>{tr(d)}</option>)}</select>
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isDefault" defaultChecked={a?.isDefault} className="size-4" /> <T>Use as default address</T></label>
      <Msg s={state} />
      <button className="btn btn-ember" disabled={pending}><T>{pending ? 'Saving…' : 'Save address'}</T></button>
    </form>
  );
}

export function ComplaintForm({ refCode }: { refCode?: string }) {
  const tr = useT();
  const [state, action, pending] = useActionState<ComplaintState, FormData>(raiseComplaint, null);
  if (state?.ok) return <div className="rounded-3xl bg-forest/10 p-5 text-forest"><b className="block text-lg"><T>Complaint received</T></b><T>{state.message}</T></div>;
  return (
    <form action={action} className="space-y-4 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label"><T>Complaint about</T>
          <select name="topic" required className="field">{COMPLAINT_TOPICS.map((t) => <option key={t.id} value={t.id}>{tr(t.name)}</option>)}</select>
        </label>
        <label className="label"><T>Order / repair code (optional)</T><input name="refCode" defaultValue={refCode} maxLength={20} placeholder={tr("TF-… or RP-…")} className="field uppercase" /></label>
      </div>
      <label className="label"><T>Subject</T><input name="subject" required minLength={4} maxLength={120} className="field" /></label>
      <label className="label"><T>Details</T><textarea name="details" required minLength={15} maxLength={3000} className="field !min-h-32" placeholder={tr("What happened? When? Who did you talk to?")} /></label>
      <Msg s={state} />
      <button className="btn btn-ember" disabled={pending}><T>{pending ? 'Sending…' : 'Submit complaint'}</T></button>
    </form>
  );
}
