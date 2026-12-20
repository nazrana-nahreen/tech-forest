'use client';
import { T, useT } from '@/components/lang';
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
  if (state.error) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700"><T>{state.error}</T></p>;
  if (state.message) return <p role="status" className="rounded-xl bg-forest/10 px-4 py-2.5 text-sm text-forest"><T>{state.message}</T></p>;
  return null;
}

function Password({ name = 'password', label = 'Password', auto = 'current-password' }: { name?: string; label?: string; auto?: string }) {
  const tr = useT();
  const [show, setShow] = useState(false);
  return (
    <label className="label">
      <T>{label}</T>
      <span className="relative">
        <input name={name} type={show ? 'text' : 'password'} required minLength={name === 'current' ? 1 : 8} autoComplete={auto} className="field pr-12" />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest" aria-label={tr(show ? 'Hide password' : 'Show password')}>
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
      <b><T>Development mode:</T></b> <T>no SMS gateway is set, so the code is shown here:</T> <b className="tracking-[.3em]">{code}</b>
    </p>
  );
}

/* ---------------- Login ---------------- */
export function LoginForm({ next, reset }: { next: string; reset: boolean }) {
  const tr = useT();
  const [state, action, pending] = useActionState(logIn, reset ? { message: 'Password changed. Log in with your new password.' } : null);
  useGo(state);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="label"><T>Mobile number or email</T>
        <input name="id" required autoComplete="username" inputMode="text" placeholder={tr("01XXXXXXXXX")} className="field" />
      </label>
      <div className="space-y-1.5">
        <Password />
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-muted"><input type="checkbox" name="remember" defaultChecked className="accent-forest" /> <T>Keep me logged in</T></label>
          <Link href="/account/forgot" className="font-semibold text-ember hover:underline"><T>Forgotten password?</T></Link>
        </div>
      </div>
      <Turnstile />
      <Alert state={state?.redirect ? null : state} />
      <button className="btn btn-forest w-full" disabled={pending}><T>{pending ? 'Logging in…' : 'Login'}</T></button>
      <div className="flex items-center gap-3 py-2 text-xs text-muted"><span className="h-px flex-1 bg-bark/15" /><T>Don’t have an account?</T><span className="h-px flex-1 bg-bark/15" /></div>
      <Link href={`/account/register${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`} className="btn btn-outline w-full text-forest"><T>Create your account</T></Link>
    </form>
  );
}

/* ---------------- Register (with SMS OTP) ---------------- */
type Vals = Record<string, string>;
const START: Vals = { name: '', phone: '', email: '', password: '', confirm: '', district: '', student: '', institution: '', level: '', className: '', studentId: '' };

export function RegisterForm({ next, studentDefault }: { next: string; studentDefault: boolean }) {
  const tr = useT();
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
          <label className="label"><T>Full name</T><input name="name" value={vals.name} onChange={set('name')} required autoComplete="name" className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label"><T>Mobile number</T><input name="phone" value={vals.phone} onChange={set('phone')} required inputMode="tel" autoComplete="tel" placeholder={tr("01XXXXXXXXX")} className="field" /></label>
            <label className="label"><T>District</T>
              <select name="district" value={vals.district} onChange={set('district')} required className="field">
                <option value="">{tr("Choose…")}</option>{DISTRICTS.map((d) => <option key={d} value={d}>{tr(d)}</option>)}
              </select>
            </label>
          </div>
          <label className="label"><T>Email</T> <span className="text-[11px]"><T>(optional — for receipts)</T></span><input name="email" type="email" value={vals.email} onChange={set('email')} autoComplete="email" className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label"><T>Password</T><input name="password" type="password" value={vals.password} onChange={set('password')} required minLength={8} autoComplete="new-password" className="field" /></label>
            <label className="label"><T>Confirm password</T><input name="confirm" type="password" value={vals.confirm} onChange={set('confirm')} required minLength={8} autoComplete="new-password" className="field" /></label>
          </div>

          <label className={cn('flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition', student ? 'border-forest bg-forest/5' : 'border-bark/15 bg-paper hover:border-bark/30')}>
            <input type="checkbox" name="student" checked={student} onChange={set('student')} className="mt-1 size-4 accent-forest" />
            <span>
              <span className="flex items-center gap-2 font-semibold text-forest"><GraduationCap className="size-5" /> <T>I’m a student</T></span>
              <span className="mt-0.5 block text-xs text-muted"><T>Get a student account: request project builds (drones, robots, science models) and student offers.</T></span>
            </span>
          </label>
          <AnimatePresence initial={false}>
            {student && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="grid gap-4 rounded-2xl bg-sand/50 p-4 sm:grid-cols-2">
                  <label className="label sm:col-span-2"><T>School / college / university name</T><input name="institution" value={vals.institution} onChange={set('institution')} required={student} className="field" /></label>
                  <label className="label"><T>Level</T>
                    <select name="level" value={vals.level} onChange={set('level')} required={student} className="field">
                      <option value="">{tr("Choose…")}</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{tr(l.name)}</option>)}
                    </select>
                  </label>
                  <label className="label"><T>Class / year / department</T><input name="className" value={vals.className} onChange={set('className')} placeholder={tr("e.g. Class 10, HSC 2nd year, CSE")} className="field" /></label>
                  <label className="label sm:col-span-2"><T>Student ID</T> <span className="text-[11px]"><T>(optional)</T></span><input name="studentId" value={vals.studentId} onChange={set('studentId')} className="field" /></label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <Turnstile />
          <Alert state={s1} />
          <button className="btn btn-ember w-full" disabled={sending}><MessageSquareText className="size-4" /> <T>{sending ? 'Sending code…' : 'Send OTP to my phone'}</T></button>
          <p className="text-center text-sm text-muted"><T>Already have an account?</T> <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="font-semibold text-forest hover:underline"><T>Log in</T></Link></p>
        </motion.form>
      ) : (
        <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl bg-forest/10 p-4 text-sm text-forest">
            <ShieldCheck className="size-8 shrink-0" />
            <span><T>Enter the 6-digit code we sent by SMS to</T> <b>{vals.phone}</b><T>. It expires in 5 minutes.</T></span>
          </div>
          <DevCode code={s1?.devCode} />
          <form action={finish} className="space-y-4">
            {hidden}<input type="hidden" name="next" value={next} />
            <OtpInput />
            <Alert state={s2?.redirect ? null : s2} />
            <button className="btn btn-forest w-full" disabled={finishing}><T>{finishing ? 'Verifying…' : 'Verify & create account'}</T></button>
          </form>
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={() => setStage('form')} className="flex items-center gap-1 text-muted hover:text-forest"><ArrowLeft className="size-4" /> <T>Change details</T></button>
            <form action={send}>
              {hidden}<input type="hidden" name="resend" value="1" />
              <button disabled={left > 0 || sending} className="font-semibold text-ember disabled:text-muted"><T>{left > 0 ? `Resend code in ${left}s` : 'Resend code'}</T></button>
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
  const tr = useT();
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
        <label className="label"><T>Mobile number on your account</T><input name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" placeholder={tr("01XXXXXXXXX")} className="field" /></label>
        <Turnstile />
        <Alert state={s1} />
        <button className="btn btn-forest w-full" disabled={sending}><T>{sending ? 'Sending…' : 'Send reset code'}</T></button>
        <p className="text-center text-sm"><Link href="/account/login" className="text-muted hover:text-forest"><T>Back to login</T></Link></p>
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
        <button className="btn btn-forest w-full" disabled={finishing}><T>{finishing ? 'Saving…' : 'Set new password'}</T></button>
      </form>
      <form action={send} className="text-right text-sm">
        <input type="hidden" name="phone" value={phone} /><input type="hidden" name="resend" value="1" />
        <button disabled={left > 0 || sending} className="font-semibold text-ember disabled:text-muted"><T>{left > 0 ? `Resend code in ${left}s` : 'Resend code'}</T></button>
      </form>
    </div>
  );
}

export { Password, Alert };
