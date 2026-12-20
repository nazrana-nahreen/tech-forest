'use client';
import { useActionState } from 'react';
import { adjustStock, type AdminState } from '@/app/actions/admin';

export function StockForm({ products, selected }: { products: { id: number; name: string; stock: number }[]; selected?: number }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(adjustStock, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <h2 className="text-xl font-bold text-forest">Adjust stock</h2>
      <label className="label">Product<select name="productId" defaultValue={selected ?? ''} required className="field"><option value="" disabled>Choose…</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock})</option>)}</select></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="label">Change (+/−)<input name="delta" type="number" required placeholder="+10 or -2" className="field" /></label>
        <label className="label sm:col-span-2">Reason<select name="reason" className="field"><option value="restock">Restock (new delivery)</option><option value="return">Customer return</option><option value="damage">Damaged / lost</option><option value="adjust">Count correction</option></select></label>
      </div>
      <label className="label">Note<input name="note" maxLength={200} placeholder="Supplier, invoice no…" className="field" /></label>
      {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      {state?.ok && <p className="text-sm text-forest" role="status">{state.message}</p>}
      <button className="btn btn-forest w-full" disabled={pending}>Save change</button>
    </form>
  );
}
