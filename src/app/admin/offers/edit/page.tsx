import { asc, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteOffer } from '@/app/actions/admin';
import { PageHead } from '../../ui';
import { OfferForm } from './offer-form';

export const metadata = { title: 'Edit offer' };

const local = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default async function EditOffer({ searchParams }: PageProps<'/admin/offers/edit'>) {
  await requireAdmin();
  const id = Number((await searchParams).id) || 0;
  const [o, products] = await Promise.all([
    id ? db.query.offers.findFirst({ where: eq(schema.offers.id, id) }) : Promise.resolve(undefined),
    db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products).where(eq(schema.products.active, true)).orderBy(asc(schema.products.name)),
  ]);
  if (id && !o) notFound();
  const start = o?.startsAt ?? new Date();
  const end = o?.endsAt ?? new Date(start.getTime() + 7 * 864e5);
  return (
    <>
      <PageHead title={o ? `Edit · ${o.title}` : 'New offer'}>
        {o && <form action={deleteOffer}><input type="hidden" name="id" value={o.id} /><button className="btn btn-outline btn-sm text-red-700">Delete</button></form>}
      </PageHead>
      <OfferForm products={products} o={{
        id: o?.id, title: o?.title ?? '', summary: o?.summary ?? '', body: o?.body ?? '', theme: o?.theme ?? 'forest', outlet: o?.outlet ?? 'All outlets & online',
        terms: (o?.terms ?? []).join('\n'), productIds: o?.productIds ?? [], startsAt: local(start), endsAt: local(end), active: o?.active ?? true, banner: o?.banner ?? '',
      }} />
    </>
  );
}
