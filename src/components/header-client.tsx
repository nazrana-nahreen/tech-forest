'use client';
import { LangToggle, T, useT } from '@/components/lang';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight, Bot, ChevronDown, Gift, Headphones, House, LayoutDashboard, MapPin, Menu, PackageSearch, Phone, UserRound, Wrench, X,
} from 'lucide-react';

const NAV_ICON: Record<string, typeof Phone> = { accessories: Headphones, building: Bot, servicing: Wrench };
import { LineIcon } from './line-icon';
import { cn } from '@/lib/utils';

type MenuItem = { href: string; label: string; sub?: string; icon?: string };
export type MenuDef = { key: string; label: string; href: string; intro: string; items: MenuItem[] };

/** Close menus when the route changes (state reset during render, no effect needed). */
function useRouteReset(fn: () => void) {
  const pathname = usePathname();
  const [last, setLast] = useState(pathname);
  if (last !== pathname) { setLast(pathname); fn(); }
  return pathname;
}

export function HeaderBar({ menus, user, phone, offerCount }: {
  menus: MenuDef[]; user: { name: string; role: string } | null; phone: string; offerCount: number;
}) {
  const tr = useT();
  const [drawer, setDrawer] = useState(false);
  const pathname = useRouteReset(() => { setDrawer(false); });
  const accountHref = user ? (user.role === 'admin' ? '/admin' : '/account') : '/account/login';

  return (
    <>
      <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5">
        {/* phones and tablets have no menu row, so Home and Menu live here */}
        <LangToggle className="lg:order-last lg:ml-0.5" />
        {pathname !== '/' && (
          <Link href="/" className="grid size-10 place-items-center rounded-full text-ember hover:bg-forest/8 lg:hidden" aria-label={tr("Home")}><House className="size-[19px]" /></Link>
        )}
        <Link href="/offers" aria-label={tr('Offers')} className="hidden items-center gap-1.5 px-2 py-2 font-nav text-[14px] font-semibold uppercase text-ink/75 hover:text-forest lg:flex">
          <span className="relative text-ember">
            <Gift className="size-[17px]" />
            {offerCount > 0 && <span className="absolute -right-1 -top-1 size-2 animate-ping rounded-full bg-ember" />}
          </span>
          <span className="hidden xl:inline"><T>Offers</T></span>
        </Link>
        <Link href={accountHref} title={tr(user ? (user.role === 'admin' ? 'Admin panel' : 'My account') : 'Login or register')}
          className="hidden items-center gap-1.5 rounded-lg bg-forest px-3 py-1.5 font-nav text-[14px] font-semibold uppercase text-cream transition hover:bg-forest-deep lg:flex">
          {user?.role === 'admin' ? <LayoutDashboard className="size-4" /> : <UserRound className="size-4" />}
          <span className="max-w-20 truncate"><T>{user ? user.name.split(' ')[0] : 'Login'}</T></span>
        </Link>
        <button onClick={() => setDrawer(true)} className="ml-1 flex h-10 items-center gap-2 rounded-full bg-forest pl-3 pr-3.5 text-cream transition hover:bg-forest-deep lg:hidden" aria-label={tr("Open menu")}>
          <Menu className="size-[18px]" /><span className="hidden text-[13px] font-semibold sm:inline"><T>Menu</T></span>
        </button>
      </div>

      <SideDrawer open={drawer} onClose={() => setDrawer(false)} menus={menus} user={user} accountHref={accountHref} phone={phone} />
    </>
  );
}

/** Right-side menu: every section, account links and support. Works on all screen sizes. */
function SideDrawer({ open, onClose, menus, user, accountHref, phone }: {
  open: boolean; onClose: () => void; menus: MenuDef[]; user: { name: string; role: string } | null; accountHref: string; phone: string;
}) {
  const tr = useT();
  const [section, setSection] = useState<string | null>('accessories');
  // the header is blurred, which would trap a fixed panel inside it, so the menu is drawn on <body>
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-bark-deep/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside
            role="dialog" aria-label={tr("Menu")}
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="grain absolute right-0 top-0 flex h-full w-[88%] max-w-[400px] flex-col overflow-y-auto bg-cream"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="logs flex items-center justify-between px-5 py-5">
              <div>
                <p className="font-display text-xl font-bold"><T>{user ? `Hi, ${user.name.split(' ')[0]}` : 'Welcome to the forest'}</T></p>
                <Link href={accountHref} className="text-sm text-amber underline-offset-2 hover:underline"><T>{user ? 'Go to my account →' : 'Login or create an account →'}</T></Link>
              </div>
              <button onClick={onClose} className="grid size-10 place-items-center rounded-full bg-cream/15" aria-label={tr("Close menu")}><X className="size-5" /></button>
            </div>
            <div className="flex-1 p-4">
              {menus.map((m, mi) => (
                <motion.div key={m.key} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * mi + 0.1 }}
                  className="mb-2 overflow-hidden rounded-2xl bg-paper ring-1 ring-bark/10">
                  <button onClick={() => setSection(section === m.key ? null : m.key)} aria-expanded={section === m.key}
                    className="flex w-full items-center justify-between px-4 py-3.5 font-display text-lg font-semibold text-forest">
                    <T>{m.label}</T><ChevronDown className={cn('size-5 transition-transform', section === m.key && 'rotate-180')} />
                  </button>
                  <AnimatePresence initial={false}>
                    {section === m.key && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="grid grid-cols-2 gap-1 px-2 pb-3">
                          {m.items.map((it) => (
                            <Link key={it.href} href={it.href} className="flex items-center gap-2 rounded-xl p-2 text-[13px] font-medium hover:bg-sand">
                              <LineIcon name={it.icon || 'box'} className="size-6 shrink-0 text-forest" /><T>{it.label}</T>
                            </Link>
                          ))}
                          <Link href={m.href} className="col-span-2 mt-1 flex items-center gap-1 rounded-xl px-2 py-1.5 text-sm font-semibold text-ember"><T>View all</T> <ArrowRight className="size-4" /></Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
              <div className="mt-4 grid grid-cols-2 gap-2 text-[14px] font-medium">
                {[['Offers', '/offers'], ['Compare', '/compare'], ['Track order / repair', '/track'], ['Find our store', '/stores'], ['Warranty', '/warranty'], ['Contact us', '/contact']].filter(([, h]) => user || h !== '/compare').map(([l, h]) => (
                  <Link key={h} href={h} className="rounded-xl bg-paper px-3 py-2.5 ring-1 ring-bark/10 hover:bg-sand"><T>{l}</T></Link>
                ))}
              </div>
            </div>
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="m-4 flex items-center gap-3 rounded-2xl bg-forest p-4 text-cream">
              <Phone className="size-5 text-amber" /><span><span className="block text-xs text-cream/70"><T>Need help? Call us</T></span><b>{phone}</b></span>
            </a>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** The menu inside the header row, with hover mega-menus (desktop). */
export function HeaderNav({ menus }: { menus: MenuDef[] }) {
  const tr = useT();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = useRouteReset(() => setOpenMenu(null));
  const enter = (k: string) => { if (timer.current) clearTimeout(timer.current); setOpenMenu(k); };
  const leave = () => { timer.current = setTimeout(() => setOpenMenu(null), 140); };
  const active = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const link = 'relative whitespace-nowrap px-[5px] py-2 font-nav text-[14px] font-semibold uppercase text-ink/75 transition-colors hover:text-forest xl:px-1.5';

  return (
    <nav className="ml-auto hidden lg:block" aria-label={tr("Main")}>
      <div className="flex items-center">
        {pathname !== '/' && <Link href="/" aria-label={tr('Home')} title={tr('Home')} className={cn(link, 'flex items-center gap-1')}><House className="size-[17px] text-ember" /></Link>}
        {menus.map((m, i) => (
          <div key={m.key} className="relative" onMouseEnter={() => enter(m.key)} onMouseLeave={leave}>
            <button className={cn(link, 'flex items-center gap-1', active(m.href) && 'text-forest')} aria-expanded={openMenu === m.key}
              onClick={() => setOpenMenu(openMenu === m.key ? null : m.key)}>
              {(() => { const I = NAV_ICON[m.key]; return I ? <I className="hidden size-[15px] text-ember xl:block" /> : null; })()}
              <T>{m.label}</T> <ChevronDown className={cn('size-3.5 transition-transform', openMenu === m.key && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {openMenu === m.key && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.18 }}
                  className={cn('absolute top-full z-50 mt-2 w-[640px] overflow-hidden rounded-3xl border border-bark/10 bg-paper shadow-lift', i === 2 ? '-left-56' : i === 1 ? '-left-24' : 'left-0')}
                >
                  <div className="grid grid-cols-[210px_1fr]">
                    <div className="logs flex flex-col justify-between p-5">
                      <div>
                        <p className="eyebrow !text-amber"><T>{m.label}</T></p>
                        <p className="mt-2 text-[13px] leading-relaxed text-cream/85"><T>{m.intro}</T></p>
                      </div>
                      <Link href={m.href} className="btn btn-ember btn-sm mt-6 w-fit"><T>View all</T> <ArrowRight className="size-3.5" /></Link>
                    </div>
                    <ul className="grid max-h-[400px] grid-cols-2 gap-1 overflow-auto p-3">
                      {m.items.map((it, n) => (
                        <motion.li key={it.href} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.02 }}>
                          <Link href={it.href} className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-sand/60">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream text-forest ring-1 ring-bark/10 transition group-hover:bg-forest group-hover:text-cream">
                              <LineIcon name={it.icon || 'box'} className="size-6" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13.5px] font-semibold text-ink"><T>{it.label}</T></span>
                              {it.sub && <span className="line-clamp-2 block text-[11.5px] text-muted"><T>{it.sub}</T></span>}
                            </span>
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        <Link href="/track" className={cn(link, 'flex items-center gap-1', active('/track') && 'text-forest')}><PackageSearch className="hidden size-[15px] text-ember xl:block" /><T>Track order</T></Link>
        <Link href="/stores" className={cn(link, 'flex items-center gap-1', active('/stores') && 'text-forest')}><MapPin className="hidden size-[15px] text-ember xl:block" /><T>Find our store</T></Link>
        <Link href="/contact" className={cn(link, 'flex items-center gap-1', active('/contact') && 'text-forest')}><Phone className="hidden size-[15px] text-ember xl:block" /><T>Contact</T></Link>
      </div>
    </nav>
  );
}
