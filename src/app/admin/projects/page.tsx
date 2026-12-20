import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { updateProject } from '@/app/actions/admin';
import { PROJECT_KINDS, PROJECT_STATUSES, fmtDate, taka } from '@/lib/utils';
import { Badge, PageHead } from '../ui';

export const metadata = { title: 'Projects' };

export default async function Projects() {
  await requireAdmin();
  const rows = await db.select({ p: schema.projects, name: schema.user.name, email: schema.user.email, phone: schema.user.phone }).from(schema.projects)
    .innerJoin(schema.user, eq(schema.projects.userId, schema.user.id)).orderBy(desc(schema.projects.createdAt)).limit(150);
  return (
    <>
      <PageHead title="Student projects" sub="Building requests (PJ-). Adding a quote moves a request to “quoted”; the student accepts it in their portal." />
      <div className="space-y-3">
        {rows.map(({ p, name, email, phone }) => (
          <details key={p.id} className="card overflow-hidden">
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-6 gap-y-1 p-4 text-sm">
              <b className="text-forest">{p.code}</b><b>{p.title}</b><span>{PROJECT_KINDS.find((k) => k.id === p.kind)?.name}</span><span className="capitalize">{p.level}</span>
              <Badge s={p.status} /><span className="ml-auto text-xs text-muted">{fmtDate(p.createdAt)}</span>
            </summary>
            <div className="grid gap-4 border-t border-bark/10 bg-sand/30 p-4 text-sm md:grid-cols-2">
              <div className="space-y-1">
                <p><b>{name}</b> · {email}{phone && ` · ${phone}`}</p>
                <p>{p.institution}</p>
                <p className="whitespace-pre-line">{p.description}</p>
                <p className="text-muted">Budget {p.budget != null ? taka(p.budget) : '—'} · Deadline {p.deadline ?? '—'} · Team {p.teamSize ?? '—'} · {p.needsReport ? 'Needs report' : 'No report'}</p>
              </div>
              <form action={updateProject} className="grid gap-2 sm:grid-cols-2">
                <input type="hidden" name="id" value={p.id} />
                <label className="label">Status<select name="status" defaultValue={p.status} className="field !min-h-9 !py-1.5">{PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
                <label className="label">Quote (৳)<input name="quote" type="number" min={0} defaultValue={p.quote ?? ''} className="field !min-h-9 !py-1.5" /></label>
                <label className="label sm:col-span-2">Note to student<textarea name="adminNotes" defaultValue={p.adminNotes ?? ''} className="field !min-h-16" /></label>
                <button className="btn btn-forest btn-sm sm:col-span-2">Update project</button>
              </form>
            </div>
          </details>
        ))}
        {!rows.length && <p className="card p-6 text-muted">No project requests yet.</p>}
      </div>
    </>
  );
}
