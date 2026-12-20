'use server';
import { forYou, productsByIds } from '@/lib/queries';

const clean = (ids: unknown) => (Array.isArray(ids) ? ids.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 20) : []);

export async function recommendations(ids: unknown) {
  const viewed = clean(ids);
  const [recent, picks] = await Promise.all([productsByIds(viewed.slice(0, 8)), forYou(viewed, 8)]);
  return { recent, picks };
}

/** Full details for the compare page (max 4 products). */
export async function compareProducts(ids: unknown) {
  const list = clean(ids).slice(0, 4);
  if (!list.length) return [];
  const { db, schema } = await import('@/lib/db');
  const { and, eq, inArray } = await import('drizzle-orm');
  const cards = await productsByIds(list);
  const rows = await db.select({ id: schema.products.id, specs: schema.products.specs, specGroups: schema.products.specGroups, keyFeatures: schema.products.keyFeatures })
    .from(schema.products).where(and(inArray(schema.products.id, list), eq(schema.products.active, true)));
  return cards.map((c) => {
    const r = rows.find((x) => x.id === c.id);
    const specs: Record<string, string> = { ...(r?.specs ?? {}) };
    for (const g of r?.specGroups ?? []) for (const row of g.rows) specs[row.k] = row.v;
    return { ...c, specs, keyFeatures: r?.keyFeatures ?? [] };
  });
}
