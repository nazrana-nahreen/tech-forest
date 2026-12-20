import { T } from '@/components/lang';
import { getT } from '@/lib/lang';
import Image from 'next/image';
import Link from 'next/link';
import { Crumbs } from '@/components/crumbs';
import type { Metadata } from 'next';
import { GraduationCap } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { listProducts } from '@/lib/queries';
import { wishedIds } from '../actions/wishlist';
import { LineIcon } from '@/components/line-icon';
import { Reveal } from '@/components/reveal';
import { ProductGrid } from '@/components/product-card';
import { PROJECT_KINDS, cn } from '@/lib/utils';
import { ProjectForm } from './project-form';

export const metadata: Metadata = { title: 'Building — student project building' };

const ICON: Record<string, string> = { drone: 'drone', robotics: 'robot', iot: 'wifi', science: 'flask', electronics: 'board', software: 'code' };
const LEVELS = [
  { id: 'school', title: 'School', points: ['Science fair working models', 'Simple circuits & solar projects', 'Explained in easy language'] },
  { id: 'college', title: 'College', points: ['Arduino & sensor projects', 'Line-follower & obstacle robots', 'Project file & presentation help'] },
  { id: 'university', title: 'University', points: ['Drones, IoT & embedded systems', 'Thesis / capstone prototypes', 'Circuit diagrams, code & report'] },
];

export default async function Building({ searchParams }: PageProps<'/building'>) {
  const tr = await getT();
  const sp = await searchParams;
  const kind = PROJECT_KINDS.find((k) => k.id === sp.kind)?.id;
  const [user, kits, wished] = await Promise.all([getUser(), listProducts({ category: 'maker-kits', limit: 4 }), wishedIds()]);

  return (
    <>
      <Crumbs items={[['Build a project']]} />
      <section className="hero-band overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-9 lg:grid-cols-[1fr_1.1fr] lg:px-6">
          <div>
            <p className="eyebrow"><T>Building · for students</T></p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight text-ink/85 md:text-5xl"><T>Build the project</T><br /><T>you’ll be proud of.</T></h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/70"><T>For school, college and university students — drones, robots, IoT and science projects. We help you plan, source parts, build, test and understand every piece.</T></p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#request" className="btn btn-ember"><T>Request a project</T></a>
              {!user && <Link href="/account/register?student=1&next=/building%23request" className="btn btn-outline text-forest"><GraduationCap className="size-4" /> <T>Create student account</T></Link>}
            </div>
          </div>
          <div className="relative mx-auto aspect-[1080/814] w-full max-w-2xl">
            <div className="absolute inset-[-4%] bg-[radial-gradient(closest-side,rgb(245_205_140/.28),transparent)]" />
            <Image src="/images/building-kits.webp" alt={tr("A robot car and breadboard circuits")} fill priority sizes="(min-width: 1024px) 620px, 92vw" />
            <Image src="/images/building-drone.webp" alt={tr("A student-built drone")} fill priority sizes="(min-width: 1024px) 620px, 92vw" className="animate-float" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
        <h2 className="text-2xl font-semibold md:text-3xl"><T>What we build</T></h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECT_KINDS.map((k, i) => (
            <Reveal key={k.id} delay={i * 0.05}>
              <a href={`/building?kind=${k.id}#request`}
                className={cn('group flex h-full gap-4 rounded-3xl p-5 ring-1 transition hover:-translate-y-1 hover:shadow-lift', kind === k.id ? 'bg-forest text-cream ring-forest' : 'bg-paper ring-bark/10')}>
                <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', kind === k.id ? 'bg-ember text-white' : 'bg-sand text-forest')}>
                  <LineIcon name={ICON[k.id]} className="size-8" />
                </span>
                <span><span className="block font-display text-xl font-bold"><T>{k.name}</T></span><span className="mt-1 block text-sm opacity-75"><T>{k.blurb}</T></span></span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-sand/60">
        <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
          <h2 className="text-2xl font-semibold md:text-3xl"><T>Made for every level</T></h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {LEVELS.map((l, i) => (
              <Reveal key={l.id} delay={i * 0.08}>
                <div className="card relative h-full overflow-hidden p-5">
                  <span className="rings absolute -right-12 -top-12 size-40 opacity-60" />
                  <p className="eyebrow"><T>Level</T> {i + 1}</p>
                  <h3 className="mt-1 text-3xl font-bold text-forest"><T>{l.title}</T></h3>
                  <ul className="mt-4 space-y-2 text-sm">{l.points.map((p) => <li key={p} className="flex gap-2"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-ember" /><T>{p}</T></li>)}</ul>
                </div>
              </Reveal>
            ))}
          </div>
          <ol className="mt-9 grid gap-4 md:grid-cols-5">
            {['Submit your idea in the portal', 'We review & send a quote', 'Accept the quote', 'We build & test it with you', 'Hand-over with docs'].map((t, i) => (
              <li key={t} className="rounded-2xl bg-paper p-4 ring-1 ring-bark/10">
                <span className="font-display text-3xl font-bold text-ember">0{i + 1}</span>
                <p className="mt-1 text-sm font-medium"><T>{t}</T></p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="request" className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-4 py-12 lg:grid-cols-[1fr_1.3fr] lg:px-6">
        <div>
          <p className="eyebrow"><T>Project request</T></p>
          <h2 className="mt-2 text-2xl font-semibold md:text-3xl"><T>Tell us about your project</T></h2>
          <p className="mt-3 text-muted"><T>Requests are linked to your Student Portal so you can follow progress, see the quote and accept it online. You get a PJ- code for tracking.</T></p>
        </div>
        {user ? (
          <ProjectForm kind={kind} institution={user.institution ?? ''} level={user.level ?? ''} />
        ) : (
          <div className="card grid place-items-center p-10 text-center">
            <GraduationCap className="size-11 text-forest" />
            <h3 className="mt-3 text-2xl font-bold"><T>Sign in to the Student Portal</T></h3>
            <p className="mt-2 max-w-sm text-sm text-muted"><T>It takes a minute — then you can submit projects and track them.</T></p>
            <div className="mt-5 flex gap-3">
              <Link href="/account/login?next=/building%23request" className="btn btn-forest"><T>Sign in</T></Link>
              <Link href="/account/register?student=1&next=/building%23request" className="btn btn-ember"><T>Sign up</T></Link>
            </div>
          </div>
        )}
      </section>

      {kits.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 lg:px-6">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-semibold md:text-3xl"><T>Kits & parts for builders</T></h2>
            <Link href="/accessories?category=maker-kits" className="text-sm font-semibold text-ember hover:underline"><T>All maker kits</T></Link>
          </div>
          <ProductGrid items={kits} wished={wished} narrow />
        </section>
      )}
    </>
  );
}
