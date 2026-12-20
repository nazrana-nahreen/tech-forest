'use server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { getUser } from '@/lib/auth';

export type QState = { ok?: boolean; error?: string; message?: string } | null;
const Q = z.object({
  productId: z.coerce.number().int().positive(),
  question: z.string().trim().min(8, 'Write your question in a few words (8+ characters)').max(500),
});

export async function askQuestion(_: QState, fd: FormData): Promise<QState> {
  const user = await getUser();
  if (!user) return { error: 'Please log in to ask a question.' };
  const parsed = Q.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const product = await db.query.products.findFirst({ where: eq(schema.products.id, parsed.data.productId) });
  if (!product) return { error: 'Product not found.' };
  await db.insert(schema.questions).values({ ...parsed.data, userId: user.id, name: user.name });
  revalidatePath(`/product/${product.slug}`);
  return { ok: true, message: 'Thanks! Our team will answer soon — the answer will show here.' };
}
