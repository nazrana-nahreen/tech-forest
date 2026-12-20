import 'server-only';
import { and, desc, eq, inArray, sum } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { pointsFor } from '@/lib/utils';

export async function myOrders(userId: string) {
  return db.query.orders.findMany({ where: eq(schema.orders.userId, userId), with: { items: true }, orderBy: desc(schema.orders.createdAt) });
}
export async function myPoints(userId: string) {
  const o = schema.orders;
  const [r] = await db.select({ total: sum(o.subtotal) }).from(o).where(and(eq(o.userId, userId), eq(o.status, 'delivered')));
  return pointsFor(Number(r?.total ?? 0));
}
export async function myCounts(userId: string) {
  const [orders, repairs, projects, saved, complaints] = await Promise.all([
    db.select({ id: schema.orders.id, status: schema.orders.status }).from(schema.orders).where(eq(schema.orders.userId, userId)),
    db.select({ id: schema.repairs.id, status: schema.repairs.status }).from(schema.repairs).where(eq(schema.repairs.userId, userId)),
    db.select({ id: schema.projects.id }).from(schema.projects).where(eq(schema.projects.userId, userId)),
    db.select({ id: schema.wishlist.id }).from(schema.wishlist).where(eq(schema.wishlist.userId, userId)),
    db.select({ id: schema.complaints.id }).from(schema.complaints).where(and(eq(schema.complaints.userId, userId), inArray(schema.complaints.status, ['open', 'in-review']))),
  ]);
  return {
    orders: orders.length,
    active: orders.filter((x) => !['delivered', 'cancelled'].includes(x.status)).length,
    repairs: repairs.filter((x) => !['collected', 'delivered-back', 'cancelled'].includes(x.status)).length,
    projects: projects.length, saved: saved.length, complaints: complaints.length,
  };
}
