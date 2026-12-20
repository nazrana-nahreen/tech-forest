'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, GraduationCap, MessageSquareText, ShieldCheck } from 'lucide-react';
import { finishReset, finishSignUp, logIn, startReset, startSignUp, type AuthState } from '@/app/actions/account';
import { Turnstile } from '@/components/turnstile';
import { OtpInput, useCountdown } from '@/components/otp-input';
import { DISTRICTS, LEVELS, cn } from '@/lib/utils';

function useGo(state: AuthState) {
  const router = useRouter();
  useEffect(() => {
    if (state?.ok && state.redirect) { router.replace(state.redirect); router.refresh(); }
  }, [state, router]);
}

function Alert({ state }: { state: AuthState }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-xl bg-forest/10 px-4 py-2.5 text-sm text-forest">{state.message}</p>;
  return null;
}

function Password({ name = 'password', label = 'Password', auto = 'current-password' }: { name?: string; label?: string; auto?: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="label">
      {label}
      <span className="relative">
        <input name={name} type={show ? 'text' : 'password'} required minLength={name === 'current' ? 1 : 8} autoComplete={auto} className="field pr-12" />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest" aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </span>
    </label>
  );
}

function DevCode({ code }: { code?: string }) {
  if (!code) return null;
  return (
    <p className="rounded-xl border border-dashed border-amber bg-amber/10 px-4 py-2.5 text-sm text-bark">
      <b>Development mode:</b> no SMS gateway is set, so the code is shown here: <b className="tracking-[.3em]">{code}</b>
    </p>
  );
}

/* ---------------- Login ---------------- */
export function LoginForm({ next, reset }: { next: string; reset: boolean }) {
  const [state, action, pending] = useActionState(logIn, reset ? { message: 'Password changed. Log in with your new password.' } : null);
  useGo(state);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="label">Mobile number or email
        <input name="id" required autoComplete="username" inputMode="text" placeholder="01XXXXXXXXX" className="field" />
      </label>
      <div className="space-y-1.5">
        <Password />
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-muted"><input type="checkbox" name="remember" defaultChecked className="accent-forest" /> Keep me logged in</label>
          <Link href="/account/forgot" className="font-semibold text-ember hover:underline">Forgotten password?</Link>
        </div>
      </div>
      <Turnstile />
      <Alert state={state?.redirect ? null : state} />
      <button className="btn btn-forest w-full" disabled={pending}>{pending ? 'Logging in…' : 'Login'}</button>
      <div className="flex items-center gap-3 py-2 text-xs text-muted"><span className="h-px flex-1 bg-bark/15" />Don’t have an account?<span className="h-px flex-1 bg-bark/15" /></div>
      <Link href={`/account/register${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`} className="btn btn-outline w-full text-forest">Create your account</Link>
    </form>
  );
}

/* ---------------- Register (with SMS OTP) ---------------- */
type Vals = Record<string, string>;
const START: Vals = { name: '', phone: '', email: '', password: '', confirm: '', district: '', student: '', institution: '', level: '', className: '', studentId: '' };

export function RegisterForm({ next, studentDefault }: { next: string; studentDefault: boolean }) {
  const [vals, setVals] = useState<Vals>({ ...START, student: studentDefault ? 'on' : '' });
  const [s1, send, sending] = useActionState(startSignUp, null);
  const [s2, finish, finishing] = useActionState(finishSignUp, null);
  const [stage, setStage] = useState<'form' | 'otp'>('form');
  const { left, start } = useCountdown();
  useGo(s2);

  // move to the code screen when a code was sent (state sync during render, no effect)
  const [seen, setSeen] = useState<AuthState>(null);
  if (s1 !== seen) {
    setSeen(s1);
    if (s1?.step === 'otp') setStage('otp');
  }
  useEffect(() => { if (s1?.step === 'otp' && s1.wait) start(s1.wait); }, [s1, start]);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setVals((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? ((e.target as HTMLInputElement).checked ? 'on' : '') : e.target.value }));
  const student = vals.student === 'on';
  const hidden = Object.entries(vals).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />);

  return (
    <AnimatePresence mode="wait">
      {stage === 'form' ? (
        <motion.form key="form" action={send} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
          <label className="label">Full name<input name="name" value={vals.name} onChange={set('name')} required autoComplete="name" className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">Mobile number<input name="phone" value={vals.phone} onChange={set('phone')} required inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className="field" /></label>
            <label className="label">District
              <select name="district" value={vals.district} onChange={set('district')} required className="field">
                <option value="">Choose…</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
          </div>
          <label className="label">Email <span className="text-[11px]">(optional — for receipts)</span><input name="email" type="email" value={vals.email} onChange={set('email')} autoComplete="email" className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">Password<input name="password" type="password" value={vals.password} onChange={set('password')} required minLength={8} autoComplete="new-password" className="field" /></label>
            <label className="label">Confirm password<input name="confirm" type="password" value={vals.confirm} onChange={set('confirm')} required minLength={8} autoComplete="new-password" className="field" /></label>
          </div>

          <label className={cn('flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition', student ? 'border-forest bg-forest/5' : 'border-bark/15 bg-paper hover:border-bark/30')}>
            <input type="checkbox" name="student" checked={student} onChange={set('student')} className="mt-1 size-4 accent-forest" />
            <span>
              <span className="flex items-center gap-2 font-semibold text-forest"><GraduationCap className="size-5" /> I’m a student</span>
              <span className="mt-0.5 block text-xs text-muted">Get a student account: request project builds (drones, robots, science models) and student offers.</span>
            </span>
          </label>
          <AnimatePresence initial={false}>
            {student && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="grid gap-4 rounded-2xl bg-sand/50 p-4 sm:grid-cols-2">
                  <label className="label sm:col-span-2">School / college / university name<input name="institution" value={vals.institution} onChange={set('institution')} required={student} className="field" /></label>
                  <label className="label">Level
                    <select name="level" value={vals.level} onChange={set('level')} required={student} className="field">
                      <option value="">Choose…</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </label>
                  <label className="label">Class / year / department<input name="className" value={vals.className} onChange={set('className')} placeholder="e.g. Class 10, HSC 2nd year, CSE" className="field" /></label>
                  <label className="label sm:col-span-2">Student ID <span className="text-[11px]">(optional)</span><input name="studentId" value={vals.studentId} onChange={set('studentId')} className="field" /></label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <Turnstile />
          <Alert state={s1} />
          <button className="btn btn-ember w-full" disabled={sending}><MessageSquareText className="size-4" /> {sending ? 'Sending code…' : 'Send OTP to my phone'}</button>
          <p className="text-center text-sm text-muted">Already have an account? <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="font-semibold text-forest hover:underline">Log in</Link></p>
        </motion.form>
      ) : (
        <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl bg-forest/10 p-4 text-sm text-forest">
            <ShieldCheck className="size-8 shrink-0" />
            <span>Enter the 6-digit code we sent by SMS to <b>{vals.phone}</b>. It expires in 5 minutes.</span>
          </div>
          <DevCode code={s1?.devCode} />
          <form action={finish} className="space-y-4">
            {hidden}<input type="hidden" name="next" value={next} />
            <OtpInput />
            <Alert state={s2?.redirect ? null : s2} />
            <button className="btn btn-forest w-full" disabled={finishing}>{finishing ? 'Verifying…' : 'Verify & create account'}</button>
          </form>
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={() => setStage('form')} className="flex items-center gap-1 text-muted hover:text-forest"><ArrowLeft className="size-4" /> Change details</button>
            <form action={send}>
              {hidden}<input type="hidden" name="resend" value="1" />
              <button disabled={left > 0 || sending} className="font-semibold text-ember disabled:text-muted">{left > 0 ? `Resend code in ${left}s` : 'Resend code'}</button>
            </form>
          </div>
          {s1?.error && <Alert state={s1} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Forgotten password ---------------- */
export function ForgotForm() {
  const [phone, setPhone] = useState('');
  const [s1, send, sending] = useActionState(startReset, null);
  const [s2, finish, finishing] = useActionState(finishReset, null);
  const { left, start } = useCountdown();
  const [seen, setSeen] = useState<AuthState>(null);
  const [stage, setStage] = useState<'phone' | 'otp'>('phone');
  if (s1 !== seen) { setSeen(s1); if (s1?.step === 'otp') setStage('otp'); }
  useEffect(() => { if (s1?.step === 'otp') start(s1.wait ?? 60); }, [s1, start]);
  useGo(s2);

  if (stage === 'phone') {
    return (
      <form action={send} className="space-y-4">
        <label className="label">Mobile number on your account<input name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" placeholder="01XXXXXXXXX" className="field" /></label>
        <Turnstile />
        <Alert state={s1} />
        <button className="btn btn-forest w-full" disabled={sending}>{sending ? 'Sending…' : 'Send reset code'}</button>
        <p className="text-center text-sm"><Link href="/account/login" className="text-muted hover:text-forest">Back to login</Link></p>
      </form>
    );
  }
  return (
    <div className="space-y-5">
      <Alert state={s1} />
      <DevCode code={s1?.devCode} />
      <form action={finish} className="space-y-4">
        <input type="hidden" name="phone" value={phone} />
        <OtpInput />
        <Password label="New password" auto="new-password" />
        <Password name="confirm" label="Confirm new password" auto="new-password" />
        <Alert state={s2?.redirect ? null : s2} />
        <button className="btn btn-forest w-full" disabled={finishing}>{finishing ? 'Saving…' : 'Set new password'}</button>
      </form>
      <form action={send} className="text-right text-sm">
        <input type="hidden" name="phone" value={phone} /><input type="hidden" name="resend" value="1" />
        <button disabled={left > 0 || sending} className="font-semibold text-ember disabled:text-muted">{left > 0 ? `Resend code in ${left}s` : 'Resend code'}</button>
      </form>
    </div>
  );
}

export { Password, Alert };
