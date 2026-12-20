import Link from 'next/link';
import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { GraduationCap } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { StatusTimeline } from '@/components/status-timeline';
import { PROJECT_FLOW, fmtDate, taka } from '@/lib/utils';
import { Empty, PanelHead, Status } from '../ui';
import { AcceptQuote } from './accept-quote';

export const metadata: Metadata = { title: 'Project quotes' };

export default async function Quotes() {
  const user = await requireUser();
  const list = await db.select().from(schema.projects).where(eq(schema.projects.userId, user.id)).orderBy(desc(schema.projects.createdAt));
  return (
    <>
      <PanelHead title="Project quotes" crumb="Quotes" action={<Link href="/building#request" className="btn btn-ember btn-sm">Request a project</Link>} />
      {list.length === 0 ? <Empty icon={GraduationCap} text="No project requests yet. Tell us what you want to build." href="/building#request" cta="Create now" /> : (
        <div className="space-y-4">
          {list.map((p) => (
            <article key={p.id} className="rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><b className="font-display text-lg">{p.title}</b> <span className="text-sm text-muted">· {p.code} · {fmtDate(p.createdAt)}</span></div>
                <Status s={p.status} />
              </div>
              <div className="mt-4"><StatusTimeline flow={PROJECT_FLOW} status={p.status} cancelledLabel="Declined" /></div>
              {(p.quote || p.adminNotes) && <p className="mt-3 rounded-2xl bg-sand/50 p-3 text-sm">{p.quote ? <>Quote: <b>{taka(p.quote)}</b>. </> : null}{p.adminNotes}</p>}
              {p.status === 'quoted' && <AcceptQuote code={p.code} />}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
