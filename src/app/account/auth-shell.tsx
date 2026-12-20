import Image from 'next/image';
import Link from 'next/link';
import { GraduationCap, Heart, PackageSearch, Truck, Wrench } from 'lucide-react';

export function AuthShell({ title, sub, crumb, children }: { title: string; sub: string; crumb: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-110px)] lg:grid-cols-[1fr_1.1fr]">
      <div className="logs relative hidden flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="rings pointer-events-none absolute -right-40 -top-40 size-[520px] animate-spin-slow opacity-40" />
        <Link href="/" className="flex items-center gap-3">
          <Image src="/images/logo.webp" alt="" width={56} height={56} className="rounded-full" />
          <span className="font-display text-2xl font-bold">Tech Forest</span>
        </Link>
        <div>
          <h2 className="text-5xl font-bold leading-tight">One account for<br />everything tech.</h2>
          <ul className="mt-8 space-y-4 text-cream/85">
            {[[PackageSearch, 'Track orders and payments'], [Wrench, 'Book repairs with home pickup'], [GraduationCap, 'Students: request and follow project builds'], [Heart, 'Save products and compare them'], [Truck, 'Saved addresses for faster checkout']].map(([I, t]) => {
              const Icon = I as typeof Heart;
              return <li key={t as string} className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-cream/10"><Icon className="size-5 text-amber" /></span>{t as string}</li>;
            })}
          </ul>
        </div>
        <p className="text-xs text-cream/60">Your mobile number is verified by SMS. We never share it.</p>
      </div>
      <div className="grain px-4 py-10">
        <div className="mx-auto w-full max-w-md">
          <nav className="mb-8 text-xs text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-forest">Home</Link> / <Link href="/account" className="hover:text-forest">Account</Link> / <span className="text-ink">{crumb}</span>
          </nav>
          <h1 className="text-4xl font-bold text-forest">{title}</h1>
          <p className="mt-2 text-muted">{sub}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** only allow same-site relative redirects */
export function safeNext(v: unknown, fallback = '/account') {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/\\') ? s : fallback;
}
