'use server';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db, schema } from '@/lib/db';
import { getUser } from '@/lib/auth';

export async function toggleWishlist(productId: number): Promise<{ ok: boolean; wished?: boolean; auth?: boolean }> {
  const user = await getUser();
  if (!user) return { ok: false, auth: true };
  const id = Number(productId);
  if (!Number.isInteger(id) || id <= 0) return { ok: false };
  const w = schema.wishlist;
  const existing = await db.select().from(w).where(and(eq(w.userId, user.id), eq(w.productId, id)));
  if (existing.length) {
    await db.delete(w).where(eq(w.id, existing[0].id));
    revalidatePath('/account/wishlist');
    return { ok: true, wished: false };
  }
  await db.insert(w).values({ userId: user.id, productId: id }).onConflictDoNothing();
  revalidatePath('/account/wishlist');
  return { ok: true, wished: true };
}

export async function wishedIds(): Promise<number[]> {
  const user = await getUser();
  if (!user) return [];
  const rows = await db.select({ id: schema.wishlist.productId }).from(schema.wishlist).where(eq(schema.wishlist.userId, user.id));
  return rows.map((r) => r.id);
}
