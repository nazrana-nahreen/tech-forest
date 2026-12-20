import Link from 'next/link';
import type { Metadata } from 'next';
import { CalendarDays, Store } from 'lucide-react';
import { activeOffers, listProducts } from '@/lib/queries';
import { wishedIds } from '@/app/actions/wishlist';
import { OfferPoster } from '@/components/offer-poster';
import { ProductGrid } from '@/components/product-card';
import { Reveal } from '@/components/reveal';
import { fmtDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Offers' };

export default async function Offers() {
  const [offers, deals, wished] = await Promise.all([activeOffers(), listProducts({ offers: true, sort: 'discount', limit: 10 }), wishedIds()]);
  return (
    <>
      <nav className="mx-auto max-w-7xl px-4 pt-6 text-xs text-muted lg:px-6"><Link href="/" className="hover:text-forest">Home</Link> / <span className="text-ink">Offers</span></nav>
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <h1 className="text-4xl font-bold text-forest">Latest offers</h1>
        {offers.length === 0 && <p className="mt-6 text-muted">No offers running right now — check back soon.</p>}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o, i) => (
            <Reveal key={o.id} delay={i * 0.06}>
              <article className="card flex h-full flex-col p-5 transition hover:-translate-y-1 hover:shadow-lift">
                <Link href={`/offers/${o.slug}`}><OfferPoster offer={o} className="aspect-square" /></Link>
                <div className="mt-4 flex items-center justify-between border-b border-bark/10 pb-3 text-xs text-muted">
                  <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{fmtDate(o.startsAt)} – {fmtDate(o.endsAt)}</span>
                  <span className="flex items-center gap-1.5"><Store className="size-4" />{o.outlet}</span>
                </div>
                <h2 className="mt-4 text-center text-2xl font-bold">{o.title}</h2>
                <p className="mt-2 flex-1 text-center text-sm text-muted">{o.summary}</p>
                <Link href={`/offers/${o.slug}`} className="btn btn-forest mx-auto mt-5">View details</Link>
              </article>
            </Reveal>
          ))}
        </div>
        {deals.length > 0 && (
          <section className="mt-20">
            <h2 className="text-3xl font-bold text-forest">Biggest discounts right now</h2>
            <div className="mt-6"><ProductGrid items={deals} wished={wished} /></div>
          </section>
        )}
      </div>
    </>
  );
}
