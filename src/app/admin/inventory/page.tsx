import { asc, desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { fmtDate } from '@/lib/utils';
import { PageHead, td, th } from '../ui';
import { StockForm } from './stock-form';

export const metadata = { title: 'Inventory' };

export default async function Inventory({ searchParams }: PageProps<'/admin/inventory'>) {
  await requireAdmin();
  const pid = Number((await searchParams).product) || undefined;
  const p = schema.products;
  const [products, moves] = await Promise.all([
    db.select({ id: p.id, name: p.name, stock: p.stock, low: p.lowStockAt, sku: p.sku }).from(p).orderBy(asc(p.stock), asc(p.name)),
    db.select({ m: schema.inventoryMovements, name: p.name }).from(schema.inventoryMovements).innerJoin(p, eq(schema.inventoryMovements.productId, p.id))
      .where(pid ? eq(schema.inventoryMovements.productId, pid) : undefined).orderBy(desc(schema.inventoryMovements.createdAt)).limit(60),
  ]);
  const value = products.reduce((s, x) => s + x.stock, 0);
  return (
    <>
      <PageHead title="Inventory" sub={`${value} units in stock · ${products.filter((x) => x.stock <= x.low).length} low or out`} />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <StockForm products={products.map((x) => ({ id: x.id, name: x.name, stock: x.stock }))} selected={pid} />
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-sand/50"><tr><th className={th}>Product</th><th className={th}>Stock</th><th className={th}>Alert at</th></tr></thead>
              <tbody className="divide-y divide-bark/10">
                {products.map((x) => (
                  <tr key={x.id}>
                    <td className={td}><a href={`?product=${x.id}`} className="hover:text-forest">{x.name}</a></td>
                    <td className={td}><b className={x.stock === 0 ? 'text-red-700' : x.stock <= x.low ? 'text-ember' : 'text-forest'}>{x.stock}</b></td>
                    <td className={td}>{x.low}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card overflow-x-auto">
          <h2 className="p-4 text-xl font-bold text-forest">Stock movements{pid && ' · filtered'}</h2>
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-sand/50"><tr><th className={th}>Date</th><th className={th}>Product</th><th className={th}>Change</th><th className={th}>After</th><th className={th}>Reason</th></tr></thead>
            <tbody className="divide-y divide-bark/10">
              {moves.map(({ m, name }) => (
                <tr key={m.id}>
                  <td className={td}>{fmtDate(m.createdAt)}</td><td className={td}>{name}</td>
                  <td className={td}><b className={m.delta > 0 ? 'text-forest' : 'text-ember'}>{m.delta > 0 ? '+' : ''}{m.delta}</b></td>
                  <td className={td}>{m.stockAfter}</td>
                  <td className={td}><span className="capitalize">{m.reason}</span>{m.note && <span className="block text-xs text-muted">{m.note}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
