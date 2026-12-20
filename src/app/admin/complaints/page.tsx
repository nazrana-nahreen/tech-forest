import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { updateComplaint } from '@/app/actions/admin';
import { COMPLAINT_STATUSES, COMPLAINT_TOPICS, fmtDate } from '@/lib/utils';
import { Badge, PageHead } from '../ui';

export const metadata = { title: 'Complaints' };

export default async function Complaints() {
  await requireAdmin();
  const rows = await db.select({ c: schema.complaints, name: schema.user.name, phone: schema.user.phone }).from(schema.complaints)
    .innerJoin(schema.user, eq(schema.complaints.userId, schema.user.id)).orderBy(desc(schema.complaints.createdAt)).limit(200);
  return (
    <>
      <PageHead title="Complaints" sub="Customer complaints (CP-)" />
      <div className="space-y-3">
        {rows.map(({ c, name, phone }) => (
          <details key={c.id} className="card overflow-hidden" open={c.status === 'open'}>
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-5 gap-y-1 p-4 text-sm">
              <b className="text-forest">{c.code}</b><span>{COMPLAINT_TOPICS.find((t) => t.id === c.topic)?.name}</span><b>{c.subject}</b>
              <Badge s={c.status} /><span className="ml-auto text-xs text-muted">{name} · {phone} · {fmtDate(c.createdAt)}</span>
            </summary>
            <div className="grid gap-4 border-t border-bark/10 bg-sand/30 p-4 text-sm md:grid-cols-2">
              <div>{c.refCode && <p><b>Ref:</b> {c.refCode}</p>}<p className="mt-1 whitespace-pre-line">{c.details}</p></div>
              <form action={updateComplaint} className="grid gap-2">
                <input type="hidden" name="id" value={c.id} />
                <label className="label">Status<select name="status" defaultValue={c.status} className="field !min-h-9 !py-1.5">{COMPLAINT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
                <label className="label">Reply (customer sees it)<textarea name="reply" defaultValue={c.reply ?? ''} className="field !min-h-20" /></label>
                <button className="btn btn-forest btn-sm">Save</button>
              </form>
            </div>
          </details>
        ))}
        {!rows.length && <p className="card p-6 text-muted">No complaints. 🌿</p>}
      </div>
    </>
  );
}
