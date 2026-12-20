import Link from 'next/link';
import { eq, sql } from 'drizzle-orm';
import { ArrowRight, BadgeCheck, GraduationCap, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { bestSellers, getCategories, getServices, listProducts } from '@/lib/queries';
import { wishedIds } from './actions/wishlist';
import { ProductGrid } from '@/components/product-card';
import { RecommendRails } from '@/components/recommend-rails';
import { LineIcon } from '@/components/line-icon';
import { Reveal } from '@/components/reveal';
import { Counter, DrawIcon, FallingLeaves, ForestHero, HomeMotion, HorizontalShowcase, Marquee, PickupJourney, TiltCard } from '@/components/landing';
import { ScrollStory } from '@/components/scroll-story';
import { DEVICES, PROJECT_KINDS, taka } from '@/lib/utils';
import { deliveryInfo } from '@/lib/codes';

const TINTS = ['#2f6b3c', '#7a4a2a', '#3f6b3a', '#a65424', '#25543a', '#5b3a22'];
const KIND_ICON: Record<string, string> = { drone: 'drone', robotics: 'robot', iot: 'wifi', science: 'flask', electronics: 'board', software: 'code' };

export default async function Home() {
  const [categories, featured, fresh, best, services, wished, counts] = await Promise.all([
    getCategories(), listProducts({ limit: 10 }), listProducts({ sort: 'newest', limit: 5 }), bestSellers(8),
    getServices(), wishedIds(),
    db.select({ id: schema.products.categoryId, n: sql<number>`count(*)::int` }).from(schema.products).where(eq(schema.products.active, true)).groupBy(schema.products.categoryId),
  ]);
  const total = counts.reduce((s, c) => s + c.n, 0);
  const del = deliveryInfo();
  const half = Math.ceil(categories.length / 2);
  const chips = categories.map((c) => ({ label: c.name, icon: c.icon, href: `/accessories?category=${c.slug}` }));

  return (
    <HomeMotion>
      <ForestHero />

      <Marquee rows={[chips.slice(0, half), chips.slice(half)]} />

      <ScrollStory name="headphones" />

      {/* ---------------- THREE PATHS ---------------- */}
      <section id="paths" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-14 lg:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Three paths through the forest</p>
          <h2 className="mt-3 text-4xl font-bold text-forest md:text-5xl">What brings you here today?</h2>
        </Reveal>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {[
            { href: '/accessories', icon: 'headphones', title: 'Accessories', text: 'Chargers, cables, headphones, table lights, smart watches and trendy gadgets — genuine, with warranty.', cta: 'Shop now', tone: 'bg-paper text-ink ring-1 ring-bark/10' },
            { href: '/servicing', icon: 'multimeter', title: 'Servicing', text: 'Mobile, laptop & desktop repair. Free diagnosis, clear quotes — and home pickup if you can’t come in.', cta: 'Book a repair', tone: 'bg-forest text-cream' },
            { href: '/building', icon: 'drone', title: 'Build a Project', text: 'Drones, robots, IoT and science models for school, college and university — built, tested and explained.', cta: 'Start a project', tone: 'bg-ember text-white' },
          ].map((c, i) => (
            <Reveal key={c.href} delay={i * 0.1} className="h-full">
              <TiltCard href={c.href} className={`h-full rounded-[2rem] p-6 shadow-soft ${c.tone}`}>
                <span className="rings absolute -right-20 -top-20 size-56 opacity-40" />
                <DrawIcon name={c.icon} className="relative size-20" />
                <span className="relative mt-6 block font-display text-3xl font-bold">{c.title}</span>
                <span className="relative mt-2 block text-sm leading-relaxed opacity-80">{c.text}</span>
                <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold">{c.cta} <ArrowRight className="size-4 transition group-hover:translate-x-1.5" /></span>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <div className="mt-9 grid grid-cols-2 gap-6 rounded-[2rem] bg-sand/60 p-6 text-center md:grid-cols-4">
          {[[total, '', 'Products in stock'], [categories.length, '', 'Gadget categories'], [services.length, '+', 'Repair services'], [64, '', 'Districts we deliver to']].map(([n, s, l]) => (
            <div key={l as string}>
              <p className="font-display text-4xl font-bold text-forest md:text-5xl"><Counter to={n as number} suffix={s as string} /></p>
              <p className="mt-1 text-sm text-muted">{l as string}</p>
            </div>
          ))}
        </div>
      </section>

      <ScrollStory name="earbuds" />

      {/* ---------------- FEATURED ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Hand-picked</p>
            <h2 className="mt-2 text-4xl font-bold text-forest">Trending gadgets</h2>
          </div>
          <Link href="/accessories" className="btn btn-outline btn-sm text-forest">See all products</Link>
        </Reveal>
        <ProductGrid items={featured} wished={wished} />
      </section>

      {/* ---------------- CATEGORY SHOWCASE (pinned horizontal scroll) ---------------- */}
      <HorizontalShowcase items={categories.map((c, i) => ({
        label: c.name, icon: c.icon, href: `/accessories?category=${c.slug}`, tint: TINTS[i % TINTS.length],
        count: counts.find((x) => x.id === c.id)?.n ?? 0,
      }))} />

      <div className="h-20" />
      <ScrollStory name="repair" />

      {/* ---------------- SERVICING + HOME PICKUP ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
        <div className="grid items-end gap-6 md:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Servicing · home pickup</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight text-forest md:text-5xl">Can’t come to the shop?<br />Our van comes to you.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-bark/80">Book a home pickup for any faulty phone, laptop or gadget. We collect it from your door, repair it at our workshop and deliver it back — with tracking at every step. Pickup charge from {taka(del.pickupFee)}, free for warranty repairs.</p>
          </Reveal>
        </div>
        <div className="mt-9">
          <PickupJourney steps={[
            { title: 'Book online', text: 'Tell us the problem and pick a time slot.', icon: 'phone' },
            { title: 'We pick it up', text: 'Our vehicle collects the device from your home.', icon: 'truck' },
            { title: 'Repair & test', text: 'Free diagnosis, your approval, then the fix.', icon: 'multimeter' },
            { title: 'Delivered back', text: 'Back at your door, with repair warranty.', icon: 'shield' },
          ]} />
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {DEVICES.map((d, i) => (
            <Reveal key={d.id} delay={i * 0.08}>
              <Link href={`/servicing?device=${d.id}`} className="group block h-full rounded-3xl bg-paper p-5 ring-1 ring-bark/10 transition hover:-translate-y-1 hover:shadow-lift">
                <div className="flex items-center justify-between">
                  <LineIcon name={d.id === 'mobile' ? 'phone' : d.id} className="size-12 text-forest transition group-hover:text-ember" />
                  <ArrowRight className="size-5 text-muted transition group-hover:translate-x-1 group-hover:text-ember" />
                </div>
                <h3 className="mt-4 text-2xl font-bold text-forest">{d.name} servicing</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-bark/75">
                  {services.filter((s) => s.device === d.id).slice(0, 3).map((s) => <li key={s.id} className="flex justify-between gap-2"><span>{s.name}</span><span className="font-semibold text-ember">{taka(s.priceFrom)}+</span></li>)}
                </ul>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/servicing?pickup=1#book" className="btn btn-ember"><Truck className="size-4" /> Book home pickup</Link>
          <Link href="/servicing#book" className="btn btn-outline text-forest"><Wrench className="size-4" /> Walk-in repair</Link>
        </div>
      </section>

      <ScrollStory name="charging" />

      {/* ---------------- STUDENTS ---------------- */}
      <section className="logs overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-[1fr_1.2fr] lg:px-6">
          <Reveal>
            <p className="eyebrow !text-amber">Build a project · for students</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight md:text-6xl">Your idea,<br />built & flying.</h2>
            <p className="mt-5 max-w-md text-cream/75">School science fair, college robotics club or a university thesis prototype — create a student account, send your idea and we quote, build, test and teach you how it works.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/account/register?student=1" className="btn btn-ember"><GraduationCap className="size-4" /> Create student account</Link>
              <Link href="/building" className="btn border border-cream/30 text-cream hover:bg-cream hover:text-forest">How it works</Link>
            </div>
          </Reveal>
          <div className="relative">
            <DrawIcon name="drone" className="pointer-events-none absolute -right-10 -top-24 size-72 text-amber/25" />
            <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-3">
              {PROJECT_KINDS.map((k, i) => (
                <Reveal key={k.id} delay={i * 0.06}>
                  <Link href={`/building?kind=${k.id}`} className="group flex h-full flex-col rounded-3xl bg-cream/8 p-5 ring-1 ring-cream/15 backdrop-blur transition hover:-translate-y-1 hover:bg-cream/15">
                    <span className="grid size-12 place-items-center rounded-2xl bg-amber/15 text-amber transition group-hover:bg-ember group-hover:text-white">
                      <LineIcon name={KIND_ICON[k.id]} className="size-7" />
                    </span>
                    <span className="mt-4 font-display text-lg font-bold leading-tight">{k.name}</span>
                    <span className="mt-1 text-xs text-cream/60">{k.blurb}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ScrollStory name="gadgets" />

      {fresh.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 lg:px-6">
          <Reveal className="mb-8"><p className="eyebrow">Just landed</p><h2 className="mt-2 text-4xl font-bold text-forest">New arrivals</h2></Reveal>
          <ProductGrid items={fresh} wished={wished} />
        </section>
      )}

      <RecommendRails best={best} wished={wished} />

      {/* ---------------- TRUST ---------------- */}
      <section className="mx-auto max-w-7xl px-4 pb-10 lg:px-6">
        <div className="grid gap-4 rounded-[2rem] bg-sand/60 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [ShieldCheck, 'Genuine products', 'Brand warranty on every item'],
            [Wrench, 'Repair warranty', 'On parts and workmanship'],
            [Truck, `Delivery ${taka(del.inside)} in ${del.district}`, `${taka(del.outside)} elsewhere · COD`],
            [BadgeCheck, 'Student friendly', 'Offers on project building'],
          ].map(([Icon, t, s]) => {
            const I = Icon as typeof ShieldCheck;
            return (
              <div key={t as string} className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-forest text-cream"><I className="size-5" /></span>
                <span><span className="block font-semibold">{t as string}</span><span className="text-xs text-muted">{s as string}</span></span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- FINAL CTA ---------------- */}
      <section className="relative mx-4 mb-16 overflow-hidden rounded-[2.5rem] bg-forest text-cream lg:mx-auto lg:max-w-7xl">
        <FallingLeaves />
        <div className="relative px-6 py-14 text-center">
          <Reveal>
            <h2 className="mx-auto max-w-3xl text-4xl font-bold md:text-6xl">Join the forest — it’s free.</h2>
            <p className="mx-auto mt-4 max-w-xl text-cream/75">One account for orders, repairs with home pickup, saved addresses, wishlist, compare and student projects.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/account/register" className="btn btn-ember shine">Create my account</Link>
              <Link href="/stores" className="btn border border-cream/30 text-cream hover:bg-cream hover:text-forest">Visit our store</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </HomeMotion>
  );
}
