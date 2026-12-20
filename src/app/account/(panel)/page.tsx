import { T } from '@/components/lang';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Bookmark, CircleUserRound, ClipboardList, Gift, GraduationCap, KeyRound, MapPin, MessageSquareWarning, Package, Truck, Wallet, Wrench,
} from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { myCounts, myPoints } from './data';
import { PanelHead } from './ui';

export const metadata: Metadata = { title: 'My account' };

const TILES = [
  { href: '/account/orders', label: 'Orders', icon: ClipboardList },
  { href: '/account/edit', label: 'Edit profile', icon: CircleUserRound },
  { href: '/account/password', label: 'Change password', icon: KeyRound },
  { href: '/account/address', label: 'Addresses', icon: MapPin },
  { href: '/account/wishlist', label: 'Saved list', icon: Bookmark },
  { href: '/account/points', label: 'Forest points', icon: Gift },
  { href: '/account/transaction', label: 'Transactions', icon: Wallet },
  { href: '/account/quote', label: 'Project quotes', icon: GraduationCap },
  { href: '/account/service_request', label: 'Service requests', icon: Wrench },
  { href: '/account/complain', label: 'Raise complaint', icon: MessageSquareWarning },
];

export default async function Dashboard() {
  const user = await requireUser();
  const [c, points] = await Promise.all([myCounts(user.id), myPoints(user.id)]);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return (
    <>
      <PanelHead title="My account" />
      <div className="logs relative overflow-hidden rounded-3xl p-6 text-cream">
        <p className="text-sm text-cream/70"><T>{greet}</T>,</p>
        <p className="font-display text-3xl font-bold"><T>{user.name}</T></p>
        <p className="mt-1 text-sm text-cream/70"><T>{user.phone ?? ''}</T><T>{user.role === 'student' && user.institution ? ` · ${user.institution}` : ''}</T></p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/accessories" className="btn btn-ember btn-sm"><T>Shop now</T></Link>
          <Link href="/servicing?pickup=1#book" className="btn btn-sm bg-cream/10 text-cream ring-1 ring-cream/25"><Truck className="size-4" /> <T>Book home pickup</T></Link>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[[Package, 'Orders', c.orders, `${c.active} in progress`], [Wrench, 'Repairs', c.repairs, 'in progress'], [Gift, 'Points', points, 'Forest points'], [Bookmark, 'Saved', c.saved, 'products']].map(([I, t, n, s]) => {
          const Icon = I as typeof Gift;
          return (
            <div key={t as string} className="rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
              <Icon className="size-5 text-ember" />
              <b className="mt-2 block font-display text-3xl">{n as number}</b>
              <span className="text-sm"><T>{t as string}</T></span><span className="block text-xs text-muted"><T>{s as string}</T></span>
            </div>
          );
        })}
      </div>

      <h2 className="mt-7 font-sans text-xl font-semibold"><T>Manage your account</T></h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {TILES.map((t) => (
          <Link key={t.href} href={t.href} className="group grid place-items-center gap-2 rounded-3xl bg-paper p-5 text-center shadow-soft ring-1 ring-bark/5 transition hover:-translate-y-1 hover:ring-ember/40">
            <span className="grid size-12 place-items-center rounded-2xl bg-sand text-forest transition group-hover:bg-ember group-hover:text-white"><t.icon className="size-6" /></span>
            <span className="text-sm font-medium"><T>{t.label}</T></span>
          </Link>
        ))}
      </div>
    </>
  );
}
