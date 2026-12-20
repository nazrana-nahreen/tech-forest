import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { moderateReview } from '@/app/actions/admin';
import { fmtDate } from '@/lib/utils';
import { PageHead } from '../ui';

export const metadata = { title: 'Reviews' };

export default async function Reviews() {
  await requireAdmin();
  const rows = await db.select({ r: schema.reviews, author: schema.user.name, product: schema.products.name, slug: schema.products.slug }).from(schema.reviews)
    .innerJoin(schema.user, eq(schema.reviews.userId, schema.user.id)).innerJoin(schema.products, eq(schema.reviews.productId, schema.products.id))
    .orderBy(desc(schema.reviews.createdAt)).limit(200);
  return (
    <>
      <PageHead title="Reviews" sub="Hide spam or abusive reviews. Hidden reviews don’t count toward ratings." />
      <div className="space-y-3">
        {rows.map(({ r, author, product, slug }) => (
          <div key={r.id} className={`card flex flex-wrap items-start gap-4 p-4 text-sm ${r.hidden ? 'opacity-50' : ''}`}>
            <div className="min-w-0 flex-1">
              <p><b>{'★'.repeat(r.rating)}</b> <Link href={`/product/${slug}`} className="font-semibold text-forest">{product}</Link> · {author} · <span className="text-muted">{fmtDate(r.createdAt)}</span>{r.verified && ' · ✓ verified'}</p>
              {r.title && <p className="mt-1 font-semibold">{r.title}</p>}
              <p className="mt-1">{r.body}</p>
              {r.mediaUrl && <a href={r.mediaUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-ember underline">{r.mediaType} attached</a>}
            </div>
            <div className="flex gap-2">
              <form action={moderateReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value={r.hidden ? 'show' : 'hide'} /><button className="btn btn-outline btn-sm text-forest">{r.hidden ? 'Show' : 'Hide'}</button></form>
              <form action={moderateReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="delete" /><button className="btn btn-outline btn-sm text-red-700">Delete</button></form>
            </div>
          </div>
        ))}
        {!rows.length && <p className="card p-6 text-muted">No reviews yet.</p>}
      </div>
    </>
  );
}
