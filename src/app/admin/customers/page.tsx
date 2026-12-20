import { desc, eq, sql } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { fmtDate, taka } from '@/lib/utils';
import { PageHead, td, th } from '../ui';

export const metadata = { title: 'Customers' };

export default async function Customers() {
  await requireAdmin();
  const u = schema.user;
  const rows = await db.select({
    u, orders: sql<number>`(select count(*)::int from ${schema.orders} where ${schema.orders.userId} = ${u.id})`,
    spent: sql<number>`(select coalesce(sum(${schema.orders.total}),0)::int from ${schema.orders} where ${schema.orders.userId} = ${u.id} and ${schema.orders.status} <> 'cancelled')`,
    projects: sql<number>`(select count(*)::int from ${schema.projects} where ${schema.projects.userId} = ${u.id})`,
  }).from(u).where(eq(u.role, 'student')).orderBy(desc(u.createdAt)).limit(300);
  return (
    <>
      <PageHead title="Customers & students" sub={`${rows.length} accounts`} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="bg-sand/50"><tr><th className={th}>Name</th><th className={th}>Contact</th><th className={th}>Institution</th><th className={th}>Orders</th><th className={th}>Spent</th><th className={th}>Projects</th><th className={th}>Joined</th></tr></thead>
          <tbody className="divide-y divide-bark/10">
            {rows.map(({ u: x, orders, spent, projects }) => (
              <tr key={x.id}><td className={td}><b>{x.name}</b></td><td className={td}>{x.email}<br /><span className="text-muted">{x.phone}</span></td><td className={td}>{x.institution}<br /><span className="capitalize text-muted">{x.level}</span></td><td className={td}>{orders}</td><td className={td}>{taka(spent)}</td><td className={td}>{projects}</td><td className={td}>{fmtDate(x.createdAt)}</td></tr>
            ))}
            {!rows.length && <tr><td className={td} colSpan={7}>No accounts yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
