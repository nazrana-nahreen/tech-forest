import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { Bookmark } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { productsByIds } from '@/lib/queries';
import { ProductGrid } from '@/components/product-card';
import { Empty, PanelHead } from '../ui';

export const metadata: Metadata = { title: 'Saved list' };

export default async function Wishlist() {
  const user = await requireUser();
  const rows = await db.select({ id: schema.wishlist.productId }).from(schema.wishlist).where(eq(schema.wishlist.userId, user.id)).orderBy(desc(schema.wishlist.createdAt));
  const items = await productsByIds(rows.map((r) => r.id));
  return (
    <>
      <PanelHead title="Saved list" crumb="Saved list" />
      {items.length === 0 ? <Empty icon={Bookmark} text="Tap Save on any product to keep it here." href="/accessories" cta="Browse products" />
        : <ProductGrid items={items} wished={items.map((i) => i.id)} />}
    </>
  );
}
