import 'server-only';
import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import { db, schema } from './db';
import type { OptionGroup, Swatch } from './db/schema';

const { products: p, brands: b, categories: c, reviews: r, orderItems: oi, orders: o } = schema;

const ratingAvg = sql<number>`coalesce((select avg(${r.rating})::float from ${r} where ${r.productId} = ${p.id} and ${r.hidden} = false), 0)`;
const ratingCount = sql<number>`(select count(*)::int from ${r} where ${r.productId} = ${p.id} and ${r.hidden} = false)`;

export const cardFields = {
  id: p.id, slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, stock: p.stock,
  images: p.images, colors: p.colors, isNew: p.isNew, featured: p.featured, preorder: p.preorder, options: p.options,
  brand: b.name, category: c.slug, categoryName: c.name, categoryIcon: c.icon,
  rating: ratingAvg, reviewCount: ratingCount,
};
export type ProductCard = {
  id: number; slug: string; name: string; price: number; comparePrice: number | null; stock: number;
  images: string[]; colors: Swatch[]; isNew: boolean; featured: boolean; preorder: boolean; options: OptionGroup[];
  brand: string | null; category: string | null; categoryName: string | null; categoryIcon: string | null;
  rating: number; reviewCount: number;
};

function base() {
  return db.select(cardFields).from(p).leftJoin(b, eq(p.brandId, b.id)).leftJoin(c, eq(p.categoryId, c.id));
}

export type ProductQuery = {
  q?: string; category?: string; brand?: string; min?: number; max?: number;
  sort?: string; instock?: boolean; offers?: boolean; isNew?: boolean; featured?: boolean; limit?: number;
};

export async function listProducts(f: ProductQuery = {}): Promise<ProductCard[]> {
  const where: SQL[] = [eq(p.active, true)];
  if (f.q) {
    const q = `%${f.q.slice(0, 60)}%`;
    where.push(or(ilike(p.name, q), ilike(p.description, q), ilike(b.name, q), ilike(c.name, q))!);
  }
  if (f.category) where.push(eq(c.slug, f.category));
  if (f.brand) where.push(eq(b.slug, f.brand));
  if (f.min) where.push(gte(p.price, f.min));
  if (f.max) where.push(lte(p.price, f.max));
  if (f.min || f.max) where.push(sql`${p.price} > 0`); // price not set yet
  if (f.instock) where.push(sql`${p.stock} > 0`);
  if (f.offers) where.push(and(isNotNull(p.comparePrice), sql`${p.comparePrice} > ${p.price}`)!);
  if (f.isNew) where.push(eq(p.isNew, true));
  if (f.featured) where.push(eq(p.featured, true));
  const order = {
    'price-asc': [asc(p.price)], 'price-desc': [desc(p.price)], newest: [desc(p.createdAt), desc(p.id)],
    rating: [desc(ratingAvg)], discount: [desc(sql`(${p.comparePrice} - ${p.price})::float / nullif(${p.comparePrice},0)`)],
  }[f.sort ?? ''] ?? [desc(p.featured), desc(p.isNew), asc(p.id)];
  // what people can buy now comes first; no price yet or sold out goes last ("newest" stays by date)
  const buyable = sql`(${p.price} > 0 and (${p.stock} > 0 or ${p.preorder})) desc`;
  return base().where(and(...where)).orderBy(...(f.sort === 'newest' ? order : [buyable, ...order])).limit(Math.min(f.limit ?? 60, 100)) as Promise<ProductCard[]>;
}

export async function productsByIds(ids: number[]): Promise<ProductCard[]> {
  if (!ids.length) return [];
  const rows = (await base().where(and(inArray(p.id, ids.slice(0, 24)), eq(p.active, true)))) as ProductCard[];
  return ids.map((id) => rows.find((x) => x.id === id)).filter(Boolean) as ProductCard[];
}

export async function getProduct(slug: string) {
  const row = await db.query.products.findFirst({
    where: and(eq(p.slug, slug), eq(p.active, true)),
    with: { brand: true, category: true },
  });
  if (!row) return null;
  const revs = await db.select({
    id: r.id, rating: r.rating, title: r.title, body: r.body, mediaType: r.mediaType, mediaUrl: r.mediaUrl,
    verified: r.verified, helpful: r.helpful, createdAt: r.createdAt, userId: r.userId, author: schema.user.name,
  }).from(r).innerJoin(schema.user, eq(r.userId, schema.user.id))
    .where(and(eq(r.productId, row.id), eq(r.hidden, false))).orderBy(desc(r.createdAt));
  const dist = [5, 4, 3, 2, 1].map((s) => ({ star: s, count: revs.filter((x) => x.rating === s).length }));
  const avg = revs.length ? revs.reduce((s, x) => s + x.rating, 0) / revs.length : 0;
  return { product: row, reviews: revs, stats: { avg, count: revs.length, dist } };
}

/* ---------------- recommendations ---------------- */
export async function bestSellers(limit = 8): Promise<ProductCard[]> {
  const sold = await db.select({ id: oi.productId, qty: sql<number>`sum(${oi.qty})::int` })
    .from(oi).innerJoin(o, eq(oi.orderId, o.id))
    .where(and(isNotNull(oi.productId), ne(o.status, 'cancelled')))
    .groupBy(oi.productId).orderBy(desc(sql`sum(${oi.qty})`)).limit(limit);
  const top = await productsByIds(sold.map((s) => s.id!).filter(Boolean));
  if (top.length >= limit) return top;
  const fill = await listProducts({ featured: true, limit: limit * 2 });
  const more = await listProducts({ sort: 'rating', limit: limit * 2 });
  const seen = new Set(top.map((x) => x.id));
  for (const x of [...fill, ...more]) if (!seen.has(x.id) && top.length < limit) { top.push(x); seen.add(x.id); }
  return top;
}

export async function boughtTogether(productId: number, limit = 4): Promise<ProductCard[]> {
  const co = await db.execute<{ id: number }>(sql`
    select b.product_id as id, count(*)::int as n
    from ${oi} a join ${oi} b on a.order_id = b.order_id and b.product_id <> a.product_id
    where a.product_id = ${productId} and b.product_id is not null
    group by b.product_id order by n desc limit ${limit}`);
  const rows = 'rows' in co ? (co as { rows: { id: number }[] }).rows : (co as unknown as { id: number }[]);
  const found = await productsByIds(rows.map((x) => Number(x.id)));
  if (found.length >= limit) return found;
  // fallback: accessories that commonly pair with this category
  const me = await db.query.products.findFirst({ where: eq(p.id, productId), with: { category: true } });
  const PAIRS: Record<string, string[]> = {
    chargers: ['cables', 'power-banks'], cables: ['chargers', 'power-banks'], 'power-banks': ['cables', 'chargers'],
    headphones: ['earbuds', 'speakers'], earbuds: ['cases-glass', 'chargers'], speakers: ['power-banks', 'cables'],
    'table-lights': ['keyboards-mice', 'chargers'], 'smart-watches': ['chargers', 'earbuds'], 'cases-glass': ['chargers', 'cables'],
    'keyboards-mice': ['table-lights', 'cables'], 'maker-kits': ['maker-kits', 'power-banks'],
  };
  const cats = PAIRS[me?.category?.slug ?? ''] ?? [];
  const seen = new Set([productId, ...found.map((x) => x.id)]);
  for (const cat of cats) {
    for (const x of await listProducts({ category: cat, limit: 4, sort: 'rating' })) {
      if (!seen.has(x.id) && found.length < limit) { found.push(x); seen.add(x.id); }
    }
  }
  return found;
}

export async function related(productId: number, categoryId: number | null, limit = 4): Promise<ProductCard[]> {
  if (!categoryId) return [];
  return base().where(and(eq(p.categoryId, categoryId), ne(p.id, productId), eq(p.active, true))).limit(limit) as Promise<ProductCard[]>;
}

/** "For you": products from the categories a visitor looked at, excluding what they already saw. */
export async function forYou(viewedIds: number[], limit = 8): Promise<ProductCard[]> {
  if (!viewedIds.length) return bestSellers(limit);
  const viewed = await db.select({ cat: p.categoryId }).from(p).where(inArray(p.id, viewedIds.slice(0, 20)));
  const cats = [...new Set(viewed.map((v) => v.cat).filter(Boolean))] as number[];
  if (!cats.length) return bestSellers(limit);
  const rows = (await base().where(and(inArray(p.categoryId, cats), eq(p.active, true)))
    .orderBy(desc(ratingAvg), desc(p.featured)).limit(limit * 2)) as ProductCard[];
  const out = rows.filter((x) => !viewedIds.includes(x.id)).slice(0, limit);
  return out.length ? out : bestSellers(limit);
}

export const getCategories = () => db.select().from(c).orderBy(asc(c.sort));
/** Live products per category id. */
export async function categoryCounts() {
  const rows = await db.select({ id: p.categoryId, n: sql<number>`count(*)::int` }).from(p).where(eq(p.active, true)).groupBy(p.categoryId);
  return new Map(rows.map((r) => [r.id, r.n]));
}
export const getBrands = () => db.select().from(b).orderBy(asc(b.name));
export const getServices = () => db.select().from(schema.services).orderBy(asc(schema.services.id));

/* ---------------- offers ---------------- */
export const activeOffers = () => db.select().from(schema.offers)
  .where(and(eq(schema.offers.active, true), lte(schema.offers.startsAt, sql`now()`), gte(schema.offers.endsAt, sql`now()`)))
  .orderBy(asc(schema.offers.endsAt));

/** The soonest-ending live offer that includes this product. */
export async function offerFor(productId: number) {
  return (await activeOffers()).find((o) => o.productIds.includes(productId)) ?? null;
}

/* ---------------- product Q&A ---------------- */
export const getQuestions = (productId: number) => db.select({
  id: schema.questions.id, name: schema.questions.name, question: schema.questions.question,
  answer: schema.questions.answer, createdAt: schema.questions.createdAt, answeredAt: schema.questions.answeredAt,
}).from(schema.questions)
  .where(and(eq(schema.questions.productId, productId), eq(schema.questions.hidden, false)))
  .orderBy(desc(schema.questions.createdAt));
