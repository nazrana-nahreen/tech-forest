import Link from 'next/link';
import { desc, eq, isNull } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { answerQuestion } from '@/app/actions/admin';
import { fmtDate } from '@/lib/utils';
import { PageHead } from '../ui';

export const metadata = { title: 'Questions' };

export default async function Questions({ searchParams }: PageProps<'/admin/questions'>) {
  await requireAdmin();
  const open = (await searchParams).all !== '1';
  const rows = await db.select({ q: schema.questions, product: schema.products.name, slug: schema.products.slug }).from(schema.questions)
    .innerJoin(schema.products, eq(schema.questions.productId, schema.products.id))
    .where(open ? isNull(schema.questions.answer) : undefined).orderBy(desc(schema.questions.createdAt)).limit(200);
  return (
    <>
      <PageHead title="Product questions" sub="Answers appear on the product page">
        <div className="flex gap-2"><Link href="/admin/questions" className={open ? 'btn btn-forest btn-sm' : 'btn btn-outline btn-sm'}>Unanswered</Link><Link href="/admin/questions?all=1" className={open ? 'btn btn-outline btn-sm' : 'btn btn-forest btn-sm'}>All</Link></div>
      </PageHead>
      <div className="space-y-3">
        {rows.map(({ q, product, slug }) => (
          <div key={q.id} className={`card p-4 text-sm ${q.hidden ? 'opacity-60' : ''}`}>
            <p className="text-xs text-muted"><Link href={`/product/${slug}#questions`} className="font-semibold text-forest">{product}</Link> · {q.name} · {fmtDate(q.createdAt)}</p>
            <p className="mt-1 font-semibold">Q: {q.question}</p>
            <form action={answerQuestion} className="mt-2 flex flex-wrap gap-2">
              <input type="hidden" name="id" value={q.id} />
              <input name="answer" defaultValue={q.answer ?? ''} placeholder="Write the answer…" className="field !min-h-9 flex-1 !py-1.5" />
              <button name="op" value="answer" className="btn btn-forest btn-sm">Save answer</button>
              <button name="op" value={q.hidden ? 'show' : 'hide'} className="btn btn-outline btn-sm">{q.hidden ? 'Show' : 'Hide'}</button>
              <button name="op" value="delete" className="btn btn-sm text-red-700">Delete</button>
            </form>
          </div>
        ))}
        {!rows.length && <p className="card p-6 text-muted">{open ? 'No unanswered questions 🎉' : 'No questions yet.'}</p>}
      </div>
    </>
  );
}
