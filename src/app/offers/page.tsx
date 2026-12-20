import { T } from '@/components/lang';
import Link from 'next/link';
import { Crumbs, PageBanner } from '@/components/crumbs';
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
      <Crumbs items={[['Offers']]} />
      <PageBanner title="Latest offers" />
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 lg:px-6">
        {offers.length === 0 && <p className="mt-6 text-muted"><T>No offers running right now — check back soon.</T></p>}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o, i) => (
            <Reveal key={o.id} delay={i * 0.06}>
              <article className="card flex h-full flex-col p-5 transition hover:-translate-y-1 hover:shadow-lift">
                <Link href={`/offers/${o.slug}`}><OfferPoster offer={o} className="aspect-square" /></Link>
                <div className="mt-4 flex items-center justify-between border-b border-bark/10 pb-3 text-xs text-muted">
                  <span className="flex items-center gap-1.5"><CalendarDays className="size-4" /><T>{fmtDate(o.startsAt)}</T> – <T>{fmtDate(o.endsAt)}</T></span>
                  <span className="flex items-center gap-1.5"><Store className="size-4" /><T>{o.outlet}</T></span>
                </div>
                <h2 className="mt-4 text-center text-2xl font-bold"><T>{o.title}</T></h2>
                <p className="mt-2 flex-1 text-center text-sm text-muted"><T>{o.summary}</T></p>
                <Link href={`/offers/${o.slug}`} className="btn btn-forest mx-auto mt-5"><T>View details</T></Link>
              </article>
            </Reveal>
          ))}
        </div>
        {deals.length > 0 && (
          <section className="mt-11">
            <h2 className="text-2xl font-semibold"><T>Biggest discounts right now</T></h2>
            <div className="mt-6"><ProductGrid items={deals} wished={wished} /></div>
          </section>
        )}
      </div>
    </>
  );
}
