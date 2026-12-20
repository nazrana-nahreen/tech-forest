'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import {
  Bookmark, CircleUserRound, ClipboardList, Gift, GraduationCap, KeyRound, LayoutDashboard, LogOut, MapPin, MessageSquareWarning,
  ShieldCheck, Wallet, Wrench,
} from 'lucide-react';
import { logOut } from '@/app/actions/account';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

type L = { href: string; label: string; icon: LucideIcon };
export const ACCOUNT_LINKS: { group: string; items: L[] }[] = [
  { group: 'Orders & tracking', items: [{ href: '/account/orders', label: 'Orders', icon: ClipboardList }] },
  {
    group: 'Profile & info', items: [
      { href: '/account/address', label: 'Addresses', icon: MapPin },
      { href: '/account/edit', label: 'Edit account', icon: CircleUserRound },
      { href: '/account/password', label: 'Password', icon: KeyRound },
      { href: '/account/wishlist', label: 'Saved list', icon: Bookmark },
      { href: '/account/points', label: 'Forest points', icon: Gift },
      { href: '/account/transaction', label: 'Transactions', icon: Wallet },
      { href: '/account/quote', label: 'Project quotes', icon: GraduationCap },
    ],
  },
  {
    group: 'Quick links & support', items: [
      { href: '/account/complain', label: 'Raise complaint', icon: MessageSquareWarning },
      { href: '/account/service_request', label: 'Service requests', icon: Wrench },
    ],
  },
];

export function AccountNav({ name, student, admin }: { name: string; student: boolean; admin: boolean }) {
  const tr = useT();
  const path = usePathname();
  const router = useRouter();
  const [pending, start] = useTransition();
  const out = () => start(async () => { await logOut(); router.push('/'); router.refresh(); });
  return (
    <aside className="lg:sticky lg:top-20 lg:self-start">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:hidden">
        {[{ href: '/account', label: 'Dashboard', icon: LayoutDashboard } as L, ...ACCOUNT_LINKS.flatMap((g) => g.items)].map((l) => (
          <Link key={l.href} href={l.href} className={cn('flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium ring-1', path === l.href ? 'bg-forest text-cream ring-forest' : 'bg-paper ring-bark/10')}>
            <l.icon className="size-4" /><T>{l.label}</T>
          </Link>
        ))}
      </div>
      <nav className="hidden rounded-3xl bg-paper p-4 shadow-soft ring-1 ring-bark/5 lg:block" aria-label={tr("Account")}>
        <Link href="/account" className={cn('flex items-center gap-3 rounded-2xl p-3', path === '/account' ? 'bg-forest text-cream' : 'hover:bg-sand/60')}>
          <span className="grid size-10 place-items-center rounded-full bg-ember font-bold text-white">{name.slice(0, 1).toUpperCase()}</span>
          <span className="min-w-0"><b className="block truncate"><T>{name}</T></b><span className="text-xs opacity-75"><T>{admin ? 'Admin' : student ? 'Student account' : 'Customer account'}</T></span></span>
        </Link>
        {ACCOUNT_LINKS.map((g) => (
          <div key={g.group} className="mt-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[.18em] text-muted"><T>{g.group}</T></p>
            <ul className="mt-1">
              {g.items.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={cn('flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition', path === l.href ? 'bg-ember/10 font-semibold text-ember' : 'hover:bg-sand/60')}>
                    <l.icon className="size-4" /><T>{l.label}</T>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="mt-4 border-t border-bark/10 pt-3">
          {admin && <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-sand/60"><ShieldCheck className="size-4" /><T>Admin panel</T></Link>}
          <button onClick={out} disabled={pending} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-red-700 hover:bg-red-50"><LogOut className="size-4" /><T>{pending ? 'Logging out…' : 'Logout'}</T></button>
        </div>
      </nav>
      <button onClick={out} disabled={pending} className="mt-3 flex items-center gap-2 text-sm text-red-700 lg:hidden"><LogOut className="size-4" /><T>Logout</T></button>
    </aside>
  );
}
