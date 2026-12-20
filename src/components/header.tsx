import { T } from '@/components/lang';
import { getT } from '@/lib/lang';
import Link from 'next/link';
import Image from 'next/image';
import { getUser } from '@/lib/auth';
import { activeOffers, getCategories } from '@/lib/queries';
import { DEVICES, PROJECT_KINDS, SHOP } from '@/lib/utils';
import { HeaderBar, HeaderNav, type MenuDef } from './header-client';

const KIND_ICON: Record<string, string> = { drone: 'drone', robotics: 'robot', iot: 'wifi', science: 'flask', electronics: 'board', software: 'code' };

export async function Header() {
  const tr = await getT();
  const [user, categories, offers] = await Promise.all([getUser(), getCategories(), activeOffers()]);
  const menus: MenuDef[] = [
    {
      key: 'accessories', label: 'Accessories', href: '/accessories',
      intro: 'Chargers, cables, headphones, table lights and every gadget your day needs.',
      items: categories.map((c) => ({ href: `/accessories?category=${c.slug}`, label: c.name, icon: c.icon })),
    },
    {
      key: 'building', label: 'Build a Project', href: '/building',
      intro: 'Drones, robots and science models for school, college & university.',
      items: PROJECT_KINDS.map((k) => ({ href: `/building?kind=${k.id}`, label: k.name, sub: k.blurb, icon: KIND_ICON[k.id] })),
    },
    {
      key: 'servicing', label: 'Servicing', href: '/servicing',
      intro: 'Mobile, laptop & desktop repair — walk in, or we pick it up from your home.',
      items: [
        ...DEVICES.map((d) => ({ href: `/servicing?device=${d.id}`, label: `${d.name} servicing`, sub: d.blurb, icon: d.id === 'mobile' ? 'phone' : d.id })),
        { href: '/servicing?pickup=1#book', label: 'Home pickup repair', sub: 'We collect, fix and deliver back', icon: 'truck' },
      ],
    },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-paper/95 shadow-[0_1px_6px_rgb(18_48_27/.12)] backdrop-blur-xl">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center gap-3 px-4 lg:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={tr("Tech Forest home")}>
          <Image src="/images/logo.webp" alt="" width={38} height={38} className="rounded-full ring-2 ring-forest/15" priority />
          <span className="block leading-none">
            <span className="block font-nav text-[21px] font-extrabold uppercase tracking-tight text-forest"><T>Tech Forest</T></span>
            <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-[.12em] text-ember"><T>Accessories & Service</T></span>
          </span>
        </Link>
        <HeaderNav menus={menus} />
        <HeaderBar
          menus={menus}
          user={user ? { name: user.name, role: user.role } : null}
          phone={SHOP.phone}
          offerCount={offers.length}
        />
      </div>
    </header>
  );
}
