import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { ArrowLeft, CalendarDays, Store } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { productsByIds } from '@/lib/queries';
import { wishedIds } from '@/app/actions/wishlist';
import { OfferPoster } from '@/components/offer-poster';
import { ProductGrid } from '@/components/product-card';
import { Countdown } from '@/components/landing';
import { ShareButtons } from '@/components/share-buttons';
import { fmtDate } from '@/lib/utils';

async function load(slug: string) {
  return db.query.offers.findFirst({ where: eq(schema.offers.slug, slug) });
}
export async function generateMetadata({ params }: PageProps<'/offers/[slug]'>): Promise<Metadata> {
  const o = await load((await params).slug);
  return { title: o?.title ?? 'Offer', description: o?.summary };
}

export default async function OfferPage({ params }: PageProps<'/offers/[slug]'>) {
  const o = await load((await params).slug);
  if (!o || !o.active) notFound();
  const [items, wished] = await Promise.all([productsByIds(o.productIds), wishedIds()]);
  const ended = o.endsAt < new Date();
  return (
    <div className="bg-sand/30 pb-16">
      <nav className="mx-auto max-w-7xl px-4 pt-6 text-xs text-muted lg:px-6"><Link href="/" className="hover:text-forest">Home</Link> / <Link href="/offers" className="hover:text-forest">Offers</Link> / <span className="text-ink">{o.title}</span></nav>
      <article className="mx-auto mt-6 max-w-3xl rounded-[2rem] bg-paper p-5 shadow-soft ring-1 ring-bark/5 md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/offers" className="flex items-center gap-2 font-sans text-xl font-semibold"><ArrowLeft className="size-5" /> Offer details</Link>
          {ended ? <span className="chip bg-bark text-cream">Offer ended</span> : (
            <div className="flex items-center gap-3"><span className="text-xs font-semibold uppercase tracking-[.2em] text-muted">Offer ends in</span><Countdown to={o.endsAt.toISOString()} /></div>
          )}
        </div>
        <OfferPoster offer={o} className="mt-6 aspect-[4/3]" />
        <h1 className="mt-6 font-sans text-3xl font-semibold">{o.title}</h1>
        <p className="mt-2 flex flex-wrap gap-5 border-b border-bark/10 pb-4 text-sm text-muted">
          <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{fmtDate(o.startsAt)} – {fmtDate(o.endsAt)}</span>
          <span className="flex items-center gap-1.5"><Store className="size-4" />{o.outlet}</span>
        </p>
        <div className="bangla mt-5 space-y-3 leading-relaxed text-bark/90">{o.body.split(/\n\s*\n/).map((t, i) => <p key={i} className={i === 0 ? 'font-semibold' : ''}>{t}</p>)}</div>
        {o.terms.length > 0 && (
          <>
            <h2 className="bangla mt-8 font-sans text-lg font-semibold">শর্তাবলী (Terms)</h2>
            <ul className="bangla mt-2 list-disc space-y-1 pl-5 text-sm text-bark/85">{o.terms.map((t) => <li key={t}>{t}</li>)}</ul>
          </>
        )}
        <div className="mt-8"><ShareButtons title={o.title} /></div>
      </article>
      {items.length > 0 && (
        <section className="mx-auto mt-9 max-w-7xl px-4 lg:px-6">
          <h2 className="text-3xl font-bold text-forest">Products in this offer</h2>
          <div className="mt-6"><ProductGrid items={items} wished={wished} /></div>
        </section>
      )}
    </div>
  );
}
