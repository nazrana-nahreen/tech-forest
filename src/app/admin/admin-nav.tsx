'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Boxes, ClipboardList, GraduationCap, LayoutDashboard, Mail, MessageCircleQuestion, MessageSquareWarning, Package, Star, Tag, Users, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

const LINKS = [
  ['/admin', 'Dashboard', LayoutDashboard], ['/admin/orders', 'Orders', ClipboardList], ['/admin/products', 'Products', Package],
  ['/admin/inventory', 'Inventory', Boxes], ['/admin/repairs', 'Repairs', Wrench], ['/admin/projects', 'Projects', GraduationCap],
  ['/admin/offers', 'Offers', Tag], ['/admin/questions', 'Questions', MessageCircleQuestion], ['/admin/complaints', 'Complaints', MessageSquareWarning],
  ['/admin/reviews', 'Reviews', Star], ['/admin/customers', 'Customers', Users], ['/admin/messages', 'Messages', Mail],
] as const;

export function AdminNav({ name }: { name: string }) {
  const path = usePathname();
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="logs rounded-3xl p-4">
        <p className="px-2 text-xs uppercase tracking-[.2em] text-amber">Admin</p>
        <p className="px-2 font-display text-lg font-bold">{name}</p>
        <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
          {LINKS.map(([href, label, Icon]) => {
            const on = href === '/admin' ? path === href : path.startsWith(href);
            return (
              <Link key={href} href={href} className={cn('flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition', on ? 'bg-cream text-forest' : 'text-cream/80 hover:bg-cream/10')}>
                <Icon className="size-4" /> {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
