'use client';
import { useT } from '@/components/lang';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Six boxes for an SMS code. Supports paste and phone autofill (one-time-code). */
export function OtpInput({ name = 'code', length = 6 }: { name?: string; length?: number }) {
  const tr = useT();
  const [vals, setVals] = useState<string[]>(Array(length).fill(''));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const put = (from: number, text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, length - from).split('');
    if (!digits.length) return;
    const next = [...vals];
    digits.forEach((d, i) => { next[from + i] = d; });
    setVals(next);
    refs.current[Math.min(length - 1, from + digits.length)]?.focus();
  };
  return (
    <div className="flex justify-between gap-2" role="group" aria-label={tr("One-time code")}>
      <input type="hidden" name={name} value={vals.join('')} />
      {vals.map((v, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={v}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={tr(`Digit ${i + 1}`)}
          autoFocus={i === 0}
          maxLength={i === 0 ? length : 1}
          onChange={(e) => {
            const t = e.target.value;
            if (t.length > 1) return put(i, t);
            const next = [...vals];
            next[i] = t.replace(/\D/g, '');
            setVals(next);
            if (next[i] && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !vals[i] && i > 0) refs.current[i - 1]?.focus(); }}
          onPaste={(e) => { e.preventDefault(); put(i, e.clipboardData.getData('text')); }}
          className="size-12 rounded-xl border border-bark/20 bg-white text-center text-xl font-bold text-forest outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/15 sm:size-14"
        />
      ))}
    </div>
  );
}

/** Counts down before "Resend code" becomes active. */
export function useCountdown() {
  const [left, setLeft] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const start = useCallback((s: number) => {
    if (timer.current) clearInterval(timer.current);
    setLeft(s);
    timer.current = setInterval(() => setLeft((x) => {
      if (x <= 1 && timer.current) clearInterval(timer.current);
      return Math.max(0, x - 1);
    }), 1000);
  }, []);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  return { left, start };
}
