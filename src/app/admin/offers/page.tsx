import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { OfferPoster } from '@/components/offer-poster';
import { fmtDate } from '@/lib/utils';
import { PageHead } from '../ui';

export const metadata = { title: 'Offers' };

export default async function Offers({ searchParams }: PageProps<'/admin/offers'>) {
  await requireAdmin();
  const saved = (await searchParams).saved;
  const rows = await db.select().from(schema.offers).orderBy(desc(schema.offers.endsAt));
  const now = new Date();
  return (
    <>
      <PageHead title="Offers" sub="Campaigns shown on /offers, the header strip and product pages"><Link href="/admin/offers/edit" className="btn btn-ember btn-sm">New offer</Link></PageHead>
      {saved && <p className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">Saved ✓</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((o) => {
          const state = !o.active ? 'Hidden' : o.endsAt < now ? 'Ended' : o.startsAt > now ? 'Scheduled' : 'Live';
          return (
            <Link key={o.id} href={`/admin/offers/edit?id=${o.id}`} className="card block p-4 transition hover:shadow-lift">
              <OfferPoster offer={o} className="aspect-[4/3]" />
              <div className="mt-3 flex items-center justify-between gap-2"><b className="line-clamp-1">{o.title}</b><span className={`chip ${state === 'Live' ? 'bg-forest text-cream' : 'bg-sand'}`}>{state}</span></div>
              <p className="text-xs text-muted">{fmtDate(o.startsAt)} – {fmtDate(o.endsAt)} · {o.productIds.length} products</p>
            </Link>
          );
        })}
        {!rows.length && <p className="card p-6 text-muted">No offers yet.</p>}
      </div>
    </>
  );
}
