'use server';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { saveUpload } from '@/lib/uploads';
import { videoEmbed } from '@/lib/video';

const Review = z.object({
  productId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(80).optional(),
  body: z.string().trim().min(10, 'Please write at least 10 characters').max(2000),
  videoUrl: z.string().trim().max(300).optional(),
});

export type FormState = { ok?: boolean; error?: string; message?: string } | null;

export async function submitReview(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: 'Please sign in to write a review.' };
  const parsed = Review.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const product = await db.query.products.findFirst({ where: eq(schema.products.id, d.productId) });
  if (!product) return { error: 'Product not found.' };

  let mediaType: string | null = null;
  let mediaUrl: string | null = null;
  try {
    const file = fd.get('media');
    if (file instanceof File && file.size > 0) {
      const saved = await saveUpload(file, ['image', 'video']);
      if (saved) { mediaType = saved.kind === 'video' ? 'video' : 'photo'; mediaUrl = saved.url; }
    } else if (d.videoUrl) {
      if (!videoEmbed(d.videoUrl)) return { error: 'Video link must be a YouTube or Facebook video URL.' };
      mediaType = 'video'; mediaUrl = d.videoUrl;
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  const bought = await db.select({ id: schema.orderItems.id }).from(schema.orderItems)
    .innerJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
    .where(and(eq(schema.orders.userId, user.id), eq(schema.orderItems.productId, d.productId), eq(schema.orders.status, 'delivered')))
    .limit(1);

  const values = { rating: d.rating, title: d.title || null, body: d.body, verified: bought.length > 0, hidden: false, createdAt: new Date(), ...(mediaUrl ? { mediaType, mediaUrl } : {}) };
  await db.insert(schema.reviews).values({ productId: d.productId, userId: user.id, ...values })
    .onConflictDoUpdate({ target: [schema.reviews.userId, schema.reviews.productId], set: values });
  revalidatePath(`/product/${product.slug}`);
  return { ok: true, message: 'Thanks! Your review is live.' };
}
