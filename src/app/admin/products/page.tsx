import Link from 'next/link';
import { asc, eq, ilike } from 'drizzle-orm';
import { Plus } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { LineIcon } from '@/components/line-icon';
import { taka } from '@/lib/utils';
import { PageHead, td, th } from '../ui';

export const metadata = { title: 'Products' };

export default async function Products({ searchParams }: PageProps<'/admin/products'>) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 60) : '';
  const p = schema.products;
  const rows = await db.select({ p, brand: schema.brands.name, cat: schema.categories.name }).from(p)
    .leftJoin(schema.brands, eq(p.brandId, schema.brands.id)).leftJoin(schema.categories, eq(p.categoryId, schema.categories.id))
    .where(q ? ilike(p.name, `%${q}%`) : undefined).orderBy(asc(p.id));
  return (
    <>
      <PageHead title="Products" sub={`${rows.length} products`}>
        <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Search…" className="field !min-h-10 !py-2" /><button className="btn btn-outline btn-sm text-forest">Search</button></form>
        <Link href="/admin/products/edit" className="btn btn-ember btn-sm"><Plus className="size-4" /> New product</Link>
      </PageHead>
      {sp.saved && <p className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">Saved ✓</p>}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-sand/50"><tr><th className={th}></th><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Stock</th><th className={th}>Flags</th><th className={th}></th></tr></thead>
          <tbody className="divide-y divide-bark/10">
            {rows.map(({ p: r, brand, cat }) => (
              <tr key={r.id} className={r.active ? '' : 'opacity-50'}>
                <td className={td}><span className="grid size-11 place-items-center overflow-hidden rounded-xl bg-sand text-forest">{r.images[0] ? <img src={r.images[0]} alt="" className="size-full object-cover" /> : <LineIcon name="box" className="size-7" />}</span></td>
                <td className={td}><b>{r.name}</b><br /><span className="text-xs text-muted">{brand} · {r.sku}</span></td>
                <td className={td}>{cat}</td>
                <td className={td}>{taka(r.price)}{r.comparePrice && <><br /><s className="text-xs text-muted">{taka(r.comparePrice)}</s></>}</td>
                <td className={td}><b className={r.stock === 0 ? 'text-red-700' : r.stock <= r.lowStockAt ? 'text-ember' : ''}>{r.stock}</b></td>
                <td className={td + ' space-x-1 text-xs'}>{r.featured && <span className="chip bg-amber/20">Featured</span>}{r.isNew && <span className="chip bg-forest/10">New</span>}{r.preorder && <span className="chip bg-sand">Pre-order</span>}{r.images.length > 1 && <span className="chip bg-sand">{r.images.length} photos</span>}{!r.active && <span className="chip bg-bark/15">Hidden</span>}</td>
                <td className={td}><Link href={`/admin/products/edit?id=${r.id}`} className="font-semibold text-ember">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
