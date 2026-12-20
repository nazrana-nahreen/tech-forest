import { T } from '@/components/lang';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PanelHead({ title, crumb, action }: { title: string; crumb?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <nav className="flex items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-forest"><T>Home</T></Link><ChevronRight className="size-3" />
        <Link href="/account" className="hover:text-forest"><T>Account</T></Link>
        {crumb && <><ChevronRight className="size-3" /><span className="text-ink"><T>{crumb}</T></span></>}
      </nav>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-forest md:text-4xl"><T>{title}</T></h1>
        {action}
      </div>
    </div>
  );
}

export function Empty({ icon: Icon, text, href, cta }: { icon: LucideIcon; text: string; href?: string; cta?: string }) {
  return (
    <div className="grid place-items-center rounded-3xl bg-paper px-6 py-12 text-center shadow-soft ring-1 ring-bark/5">
      <span className="grid size-20 place-items-center rounded-full bg-sand text-ember"><Icon className="size-9" /></span>
      <p className="mt-4 max-w-sm text-muted"><T>{text}</T></p>
      {href && <Link href={href} className="btn btn-ember mt-5"><T>{cta ?? 'Create now'}</T></Link>}
    </div>
  );
}

export function Status({ s }: { s: string }) {
  const tone = /cancel|declin|fail|closed/.test(s) ? 'bg-bark/10 text-bark'
    : /deliver|collected|resolved|paid|delivered-back/.test(s) ? 'bg-forest/10 text-forest'
    : /await|quoted|open/.test(s) ? 'bg-amber/25 text-bark' : 'bg-ember/10 text-ember';
  return <span className={cn('chip capitalize', tone)}><T>{s.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())}</T></span>;
}

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5', className)}>{children}</div>;
}
