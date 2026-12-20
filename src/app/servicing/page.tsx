import Image from 'next/image';
import Link from 'next/link';
import { Crumbs } from '@/components/crumbs';
import type { Metadata } from 'next';
import { CheckCircle2, Clock, ShieldCheck, Stethoscope, Truck } from 'lucide-react';
import { getServices } from '@/lib/queries';
import { getUser, realEmail } from '@/lib/auth';
import { pickupFee } from '@/lib/codes';
import { LineIcon } from '@/components/line-icon';
import { Reveal } from '@/components/reveal';
import { DEVICES, cn, taka } from '@/lib/utils';
import { RepairForm } from './repair-form';

export const metadata: Metadata = { title: 'Servicing — laptop, desktop & mobile repair' };

export default async function Servicing({ searchParams }: PageProps<'/servicing'>) {
  const sp = await searchParams;
  const device = (DEVICES.find((d) => d.id === sp.device)?.id ?? 'mobile') as 'mobile' | 'laptop' | 'desktop';
  const [services, user] = await Promise.all([getServices(), getUser()]);
  const list = services.filter((s) => s.device === device);
  const svcId = Number(sp.service) || undefined;

  return (
    <>
      <Crumbs items={[['Servicing']]} />
      <section className="hero-band">
        <div className="mx-auto grid max-w-7xl items-center gap-x-8 gap-y-10 px-4 py-9 lg:grid-cols-[1.1fr_1fr] lg:px-6">
          <div>
            <p className="eyebrow">Servicing & repair</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight text-ink/85 md:text-5xl">We bring your devices<br />back to life.</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/70">Laptop, desktop and mobile servicing by trained technicians. Free diagnosis, a clear quote before work starts, and a tracking code from drop-off to pickup.</p>
          </div>
          <Reveal className="mx-auto w-full max-w-xl">
            <Image src="/images/servicing.webp" alt="Two technicians repairing a phone, a laptop and a desktop" width={966} height={718} priority sizes="(min-width: 1024px) 560px, 92vw" className="h-auto w-full" />
          </Reveal>
          <ul className="grid gap-3 text-sm sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4">
            {[[Stethoscope, 'Free diagnosis', 'We find the fault before you pay anything'], [Truck, 'Home pickup', 'Our vehicle collects and returns your device'], [ShieldCheck, '30-day warranty', 'On every repair, parts and labour'], [Clock, 'Same-day for most fixes', 'Screens, batteries and ports']].map(([I, t, s]) => {
              const Icon = I as typeof Clock;
              return <li key={t as string} className="flex items-center gap-3 rounded-2xl bg-paper/80 p-3 shadow-soft"><Icon className="size-6 shrink-0 text-forest" /><span><b className="block">{t as string}</b><span className="text-muted">{s as string}</span></span></li>;
            })}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-9 lg:px-6">
        <div role="tablist" className="grid gap-3 sm:grid-cols-3">
          {DEVICES.map((d) => (
            <Link key={d.id} href={`/servicing?device=${d.id}#services`} role="tab" aria-selected={device === d.id} scroll={false}
              className={cn('flex items-center gap-4 rounded-3xl p-5 ring-1 transition', device === d.id ? 'bg-forest text-cream ring-forest shadow-lift' : 'bg-paper ring-bark/10 hover:-translate-y-0.5 hover:shadow-soft')}>
              <LineIcon name={d.id === 'mobile' ? 'phone' : d.id} className={cn('size-12', device === d.id ? 'text-amber' : 'text-forest')} />
              <span><span className="block font-display text-2xl font-bold">{d.name} servicing</span><span className="text-sm opacity-75">{d.blurb}</span></span>
            </Link>
          ))}
        </div>

        <div id="services" className="mt-7 grid scroll-mt-28 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.05}>
              <div className="card flex h-full flex-col p-5">
                <span className="grid size-11 place-items-center rounded-2xl bg-sand text-forest"><LineIcon name={s.icon} className="size-8" /></span>
                <h3 className="mt-4 text-xl font-bold">{s.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted">{s.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span><span className="text-xs text-muted">from</span> <b className="text-lg text-forest">{taka(s.priceFrom)}</b></span>
                  <span className="flex items-center gap-1 text-xs text-muted"><Clock className="size-3.5" />{s.duration}</span>
                </div>
                <Link href={`/servicing?device=${device}&service=${s.id}#book`} scroll={false} className="btn btn-outline btn-sm mt-4 text-forest">Book this</Link>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">Prices are starting labour costs; parts are quoted after diagnosis. You approve every quote before we start.</p>
      </section>

      <section id="book" className="scroll-mt-24 bg-sand/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1fr_1.3fr] lg:px-6">
          <div>
            <p className="eyebrow">Book a repair</p>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Tell us what’s wrong</h2>
            <ol className="mt-6 space-y-4">
              {['Book online — walk in, or choose home pickup and our van collects it.', 'We diagnose for free and send you a quote.', 'You approve, we repair and test.', 'Collect it, or we deliver it back to your door.'].map((t, i) => (
                <li key={t} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-ember font-bold text-white">{i + 1}</span><span className="pt-1">{t}</span></li>
              ))}
            </ol>
            <p className="mt-6 flex items-center gap-2 text-sm text-forest"><CheckCircle2 className="size-4" /> Logged-in customers see every repair in their account.</p>
          </div>
          <RepairForm
            key={`${device}-${svcId}`}
            services={services.map((s) => ({ id: s.id, device: s.device, name: s.name, priceFrom: s.priceFrom }))}
            device={device} serviceId={svcId}
            defaults={{ name: user?.name ?? '', email: realEmail(user?.email), phone: user?.phone ?? '', district: user?.district ?? '' }}
            pickup={sp.pickup === '1' || !!sp.order}
            orderCode={typeof sp.order === 'string' ? sp.order : undefined}
            pickupFee={pickupFee()}
          />
        </div>
      </section>
    </>
  );
}
