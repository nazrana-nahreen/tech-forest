import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { fmtDate } from '@/lib/utils';
import { ComplaintForm } from '../forms';
import { PanelHead, Status } from '../ui';

export const metadata: Metadata = { title: 'Raise a complaint' };

export default async function Complain({ searchParams }: PageProps<'/account/complain'>) {
  const u = await requireUser();
  const sp = await searchParams;
  const list = await db.select().from(schema.complaints).where(eq(schema.complaints.userId, u.id)).orderBy(desc(schema.complaints.createdAt));
  return (
    <>
      <PanelHead title="Raise a complaint" crumb="Complaint" />
      <ComplaintForm refCode={typeof sp.ref === 'string' ? sp.ref : undefined} />
      {list.length > 0 && (
        <>
          <h2 className="mt-7 font-sans text-xl font-semibold">Your complaints</h2>
          <div className="mt-4 space-y-3">
            {list.map((c) => (
              <article key={c.id} className="rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
                <div className="flex flex-wrap items-center justify-between gap-2"><b>{c.subject}</b><Status s={c.status} /></div>
                <p className="text-xs text-muted">{c.code}{c.refCode ? ` · ${c.refCode}` : ''} · {fmtDate(c.createdAt)}</p>
                <p className="mt-2 text-sm text-bark/85">{c.details}</p>
                {c.reply && <p className="mt-3 rounded-2xl bg-forest/8 p-3 text-sm"><b className="text-forest">Tech Forest:</b> {c.reply}</p>}
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
