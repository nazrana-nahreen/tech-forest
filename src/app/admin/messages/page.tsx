import { desc } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteMessage } from '@/app/actions/admin';
import { fmtDate } from '@/lib/utils';
import { PageHead } from '../ui';

export const metadata = { title: 'Messages' };

export default async function Messages() {
  await requireAdmin();
  const rows = await db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt)).limit(200);
  return (
    <>
      <PageHead title="Messages" sub="From the contact form" />
      <div className="space-y-3">
        {rows.map((m) => (
          <div key={m.id} className="card flex flex-wrap items-start gap-4 p-4 text-sm">
            <div className="min-w-0 flex-1"><p><b>{m.name}</b> · <a href={`mailto:${m.email}`} className="text-forest underline">{m.email}</a> · <span className="text-muted">{fmtDate(m.createdAt)}</span></p><p className="mt-1 whitespace-pre-line">{m.message}</p></div>
            <form action={deleteMessage}><input type="hidden" name="id" value={m.id} /><button className="btn btn-outline btn-sm text-red-700">Delete</button></form>
          </div>
        ))}
        {!rows.length && <p className="card p-6 text-muted">No messages.</p>}
      </div>
    </>
  );
}
