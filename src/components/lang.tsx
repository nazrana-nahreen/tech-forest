'use client';
import { createContext, useCallback, useContext, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { LANG_COOKIE, translate, type Dict, type Lang } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const Ctx = createContext<{ lang: Lang; dict: Dict | null }>({ lang: 'en', dict: null });

export function LangProvider({ lang, dict, children }: { lang: Lang; dict: Dict | null; children: ReactNode }) {
  return <Ctx.Provider value={{ lang, dict }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx).lang;

/** Translator for client components (attributes, option text). */
export function useT() {
  const { dict } = useContext(Ctx);
  return useCallback((s: string) => translate(dict, s), [dict]);
}

/** Shows its text in the visitor's language. Works in server and client components. */
export function T({ children }: { children?: ReactNode }) {
  const { dict } = useContext(Ctx);
  return <>{typeof children === 'string' ? translate(dict, children) : children}</>;
}

const remember = (l: Lang) => { document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`; };

/** EN | বাংলা switch. The choice is kept in a cookie for a year. */
export function LangToggle({ className }: { className?: string }) {
  const { lang } = useContext(Ctx);
  const router = useRouter();
  const [busy, start] = useTransition();
  const pick = (l: Lang) => {
    if (l === lang) return;
    remember(l);
    start(() => router.refresh());
  };
  return (
    <div role="group" aria-label="Language / ভাষা" className={cn('flex shrink-0 items-center rounded-md border border-forest/25 p-0.5 transition-opacity', busy && 'opacity-60', className)}>
      {([['en', 'EN', 'English'], ['bn', 'বাং', 'বাংলা']] as const).map(([l, short, full]) => (
        <button key={l} type="button" lang={l} aria-pressed={lang === l} aria-label={full} title={full} onClick={() => pick(l)}
          className={cn('h-6 min-w-7 rounded px-1.5 text-[12px] font-semibold leading-none transition-colors', lang === l ? 'bg-forest text-cream' : 'text-ink/70 hover:text-forest')}>
          {short}
        </button>
      ))}
    </div>
  );
}
