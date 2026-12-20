import { T } from '@/components/lang';
import Link from 'next/link';
import { BadgeCheck, MapPin, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { bestSellers, categoryCounts, getCategories, getServices, listProducts } from '@/lib/queries';
import { wishedIds } from './actions/wishlist';
import { ProductGrid } from '@/components/product-card';
import { RecommendRails } from '@/components/recommend-rails';
import { ProductArt } from '@/components/product-art';
import { SceneCard, ShowcaseTabs, type ShowTab } from '@/components/scene';
import { LineIcon } from '@/components/line-icon';
import { Reveal } from '@/components/reveal';
import { ForestHero, HomeMotion, PickupJourney } from '@/components/landing';
import { CATEGORY_HEX, DEVICES, cn, taka } from '@/lib/utils';
import { deliveryInfo } from '@/lib/codes';

/** The two tall tiles; the rest fill the space between and below them. */
const TALL = ['headphones', 'smart-watches'];

export default async function Home() {
  const [categories, all, fresh, best, services, wished, counts] = await Promise.all([
    getCategories(), listProducts({ limit: 100 }), listProducts({ sort: 'newest', limit: 5 }), bestSellers(8), getServices(), wishedIds(), categoryCounts(),
  ]);
  const del = deliveryInfo();
  const tall = TALL.map((s) => categories.find((c) => c.slug === s)).filter((c) => c !== undefined);
  const rest = categories.filter((c) => !tall.includes(c));
  const ordered = [tall[0], ...rest.slice(0, 3), tall[1], ...rest.slice(3)].filter(Boolean);

  // one product of each category in turn, up to six
  const six = (slugs: string[]) => {
    const groups = slugs.map((s) => all.filter((p) => p.category === s && p.price > 0));
    return [0, 1, 2, 3].flatMap((n) => groups.map((g) => g[n])).filter(Boolean).slice(0, 6);
  };
  const tabs: ShowTab[] = [
    { key: 'audio', label: 'Audio', title: 'Good sound for every part of your day', copy: 'From the morning bus to late-night study: headphones, pocket-size earbuds and speakers that fill the room.', cta: 'Shop audio', href: '/accessories?category=headphones', items: six(['headphones', 'earbuds', 'speakers']) },
    { key: 'power', label: 'Charging', title: 'Power that keeps up with you', copy: 'Fast chargers, strong cables and power banks, so your phone lasts as long as you do.', cta: 'Shop charging', href: '/accessories?category=chargers', items: six(['chargers', 'cables', 'power-banks']) },
    { key: 'desk', label: 'Desk & maker', title: 'A desk you want to sit at', copy: 'Soft light for reading, a keyboard that feels right, and kits for the project you have been planning.', cta: 'Shop desk gear', href: '/accessories?category=table-lights', items: six(['table-lights', 'keyboards-mice', 'maker-kits']) },
    { key: 'wear', label: 'Everyday carry', title: 'Wear it, carry it, protect it', copy: 'Smart watches, cases and tempered glass, plus the earbuds and cable that never leave your bag.', cta: 'Shop watches', href: '/accessories?category=smart-watches', items: six(['smart-watches', 'cases-glass', 'earbuds', 'cables']) },
  ];

  return (
    <HomeMotion>
      <ForestHero />

      {/* ---------------- CATEGORIES ---------------- */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-4 lg:px-6">
        <h2 className="sr-only"><T>Shop by category</T></h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <div className="contents lg:col-span-4 lg:grid lg:grid-cols-[1.15fr_3fr_1.15fr] lg:gap-3">
            {[ordered.slice(0, 1), [...ordered.slice(1, 4), ...ordered.slice(5, 8)], ordered.slice(4, 5)].map((group, g) => (
              <div key={g} className={cn('contents', g === 1 && 'lg:grid lg:grid-cols-3 lg:gap-3')}>
                {group.map((c, i) => <CategoryTile key={c.slug} c={c} n={counts.get(c.id) ?? 0} big={g !== 1} delay={g * 0.08 + i * 0.04} />)}
              </div>
            ))}
          </div>
          {ordered.slice(8).map((c, i) => <CategoryTile key={c.slug} c={c} n={counts.get(c.id) ?? 0} delay={i * 0.05} />)}
        </div>
      </section>

      <ShowcaseTabs tabs={tabs} />

      {/* ---------------- WHAT WE DO ---------------- */}
      <section className="mx-auto grid max-w-7xl gap-3.5 px-4 pb-12 pt-4 md:grid-cols-2 lg:px-6">
        <SceneCard title="Headphones & speakers" text="Wireless sound for travel, study and home" href="/accessories?category=speakers" set="audio" />
        <SceneCard title="Chargers & power banks" text="Fast, safe charging at home and on the move" href="/accessories?category=power-banks" set="power" />
        <SceneCard title="Mobile, laptop & desktop servicing" text="Free diagnosis and a clear quote before we start" href="/servicing" image={{ src: '/images/servicing.webp', w: 966, h: 718 }} />
        <SceneCard title="Build a project" text="Drones, robots and science models for students" href="/building" image={{ src: '/images/building-kits.webp', over: '/images/building-drone.webp', w: 1080, h: 814 }} />
        <SceneCard title="Lights & desk" text="Table lamps, keyboards and mice" href="/accessories?category=table-lights" set="desk" />
        <SceneCard title="Watches, cases & glass" text="Wear it, and keep your phone safe" href="/accessories?category=cases-glass" set="wear" />
      </section>

      {fresh.length > 0 && (
        <section className="bg-paper">
          <div className="mx-auto max-w-7xl px-4 py-11 lg:px-6">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-semibold md:text-3xl"><T>New arrivals</T></h2>
              <Link href="/accessories" className="text-sm font-semibold text-forest hover:text-ember"><T>See all products &gt;</T></Link>
            </div>
            <ProductGrid items={fresh} wished={wished} />
          </div>
        </section>
      )}

      {/* ---------------- HOME PICKUP ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold md:text-3xl"><T>Can’t come to the shop? Our van comes to you.</T></h2>
          <p className="mt-2 text-sm text-ink/70"><T>We collect your faulty device from home, repair it at our workshop and bring it back, with tracking at every step. Pickup from</T> {taka(del.pickupFee)}<T>, free for warranty repairs.</T></p>
        </Reveal>
        <div className="mx-auto mt-6 max-w-5xl">
          <PickupJourney steps={[
            { title: 'Book online', text: 'Tell us the problem and pick a time slot.', icon: 'phone' },
            { title: 'We pick it up', text: 'Our vehicle collects the device from your home.', icon: 'truck' },
            { title: 'Repair & test', text: 'Free diagnosis, your approval, then the fix.', icon: 'multimeter' },
            { title: 'Delivered back', text: 'Back at your door, with repair warranty.', icon: 'shield' },
          ]} />
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {DEVICES.map((d) => (
            <Link key={d.id} href={`/servicing?device=${d.id}`} className="group flex gap-4 rounded-2xl bg-paper p-4 ring-1 ring-forest/10 transition hover:shadow-lift">
              <LineIcon name={d.id === 'mobile' ? 'phone' : d.id} className="size-11 shrink-0 text-forest transition group-hover:text-ember" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold"><T>{`${d.name} servicing`}</T></span>
                <span className="mt-1.5 block space-y-1 text-[13px] text-ink/70">
                  {services.filter((s) => s.device === d.id).slice(0, 3).map((s) => <span key={s.id} className="flex justify-between gap-2"><span><T>{s.name}</T></span><span className="font-semibold text-forest">{taka(s.priceFrom)}+</span></span>)}
                </span>
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/servicing?pickup=1#book" className="btn btn-ember"><Truck className="size-4" /> <T>Book home pickup</T></Link>
          <Link href="/servicing#book" className="btn btn-outline text-forest"><Wrench className="size-4" /> <T>Walk-in repair</T></Link>
        </div>
      </section>

      <div className="bg-paper"><RecommendRails best={best} wished={wished} /></div>

      {/* ---------------- TRUST ---------------- */}
      <section className="bg-sand/60">
        <div className="mx-auto max-w-7xl px-4 py-11 text-center lg:px-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4">
            {([
              [ShieldCheck, 'Genuine products', 'Brand warranty on every item'],
              [Wrench, 'Repair warranty', 'On parts and workmanship'],
              [Truck, `Delivery ${taka(del.inside)} in ${del.district}`, `${taka(del.outside)} elsewhere, cash on delivery`],
              [BadgeCheck, 'Student friendly', 'Offers on project building'],
            ] as const).map(([Icon, t, s]) => (
              <div key={t}><Icon className="mx-auto size-8 text-ink/55" strokeWidth={1.6} /><p className="mt-2 text-[15px] font-semibold text-ink/80"><T>{t}</T></p><p className="text-xs text-muted"><T>{s}</T></p></div>
            ))}
          </div>
          <Link href="/stores" className="mt-9 inline-flex h-11 items-center gap-2 border-2 border-ink/70 px-6 font-nav text-lg font-semibold uppercase text-ink/80 transition hover:border-forest hover:bg-forest hover:text-cream"><MapPin className="size-5" /> <T>Find our store</T></Link>
        </div>
      </section>
    </HomeMotion>
  );
}

function CategoryTile({ c, n, big = false, delay = 0 }: { c: { slug: string; name: string; icon: string }; n: number; big?: boolean; delay?: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <Link href={`/accessories?category=${c.slug}`} className={cn('group flex h-full min-h-[104px] items-center justify-between gap-1 overflow-hidden rounded-lg bg-sand/80 pl-3 transition hover:bg-sand hover:shadow-lift lg:min-h-[132px]', big && 'lg:flex-col lg:pl-0 lg:pt-4')}>
        <span className={cn('min-w-0', big && 'lg:text-center')}>
          <span className={cn('block text-[13.5px] font-semibold leading-tight lg:text-[15px]', big && 'lg:text-xl')}><T>{c.name}</T></span>
          <span className="mt-0.5 block text-xs text-muted">{n} <T>{n === 1 ? 'product' : 'products'}</T></span>
        </span>
        <ProductArt icon={c.icon} hex={CATEGORY_HEX[c.slug]} className={cn('w-[46%] max-w-[112px] shrink-0 transition-transform duration-500 group-hover:scale-105', big && 'lg:w-[88%] lg:max-w-none')} />
      </Link>
    </Reveal>
  );
}
