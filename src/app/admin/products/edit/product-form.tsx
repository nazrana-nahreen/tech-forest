'use client';
import { useActionState, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy, X } from 'lucide-react';
import { saveProduct, type AdminState } from '@/app/actions/admin';
import { parseColors } from '@/lib/product-text';

type Opt = { id: number; name: string };
type P = {
  id: number; name: string; brandId: number | null; categoryId: number | null; price: number; comparePrice: number | null; lowStockAt: number;
  sku: string; description: string; specGroups: string; keyFeatures: string; options: string; faqs: string; preorder: boolean; preorderNote: string;
  colors: string; videos: string; images: string[]; featured: boolean; isNew: boolean; active: boolean; stock: number;
};

export function ProductForm({ p, brands, cats }: { p: P | null; brands: Opt[]; cats: Opt[] }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveProduct, null);
  const [images, setImages] = useState(p?.images ?? []);
  const [colors, setColors] = useState(p?.colors ?? 'Black #1b1b1b');
  const swatches = parseColors(colors);
  const move = (i: number, by: number) => setImages((a) => { const b = [...a]; const j = i + by; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="keepImages" value={images.join('\n')} />
      <div className="card space-y-4 p-6">
        <label className="label">Name<input name="name" required defaultValue={p?.name} className="field" /></label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="label">Brand<select name="brandId" defaultValue={p?.brandId ?? ''} className="field"><option value="">—</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
          <label className="label">Category<select name="categoryId" defaultValue={p?.categoryId ?? ''} className="field"><option value="">—</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="label">SKU<input name="sku" defaultValue={p?.sku} className="field" /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <label className="label">Price (৳)<input name="price" type="number" min={0} required defaultValue={p?.price} className="field" /></label>
          <label className="label">Old price (৳)<input name="comparePrice" type="number" min={0} defaultValue={p?.comparePrice ?? ''} className="field" /></label>
          <label className="label">Low-stock alert at<input name="lowStockAt" type="number" min={0} defaultValue={p?.lowStockAt ?? 5} className="field" /></label>
          {p ? <label className="label">Stock<input disabled value={p.stock} className="field" /><span className="text-[11px]">Change in Inventory</span></label>
            : <label className="label">Opening stock<input name="initialStock" type="number" min={0} defaultValue={0} className="field" /></label>}
        </div>
        <label className="label">Description<textarea name="description" defaultValue={p?.description} className="field" /></label>
        <label className="label">Key features — one per line (shown beside the photos)<textarea name="keyFeatures" defaultValue={p?.keyFeatures} className="field !min-h-24 text-sm" placeholder={'Model: XYZ\n20W fast charging\nType-C to Lightning'} /></label>
        <label className="label">Specification — “## Group” heading, then “Key: Value” lines<textarea name="specGroups" defaultValue={p?.specGroups} className="field !min-h-40 font-mono text-xs" placeholder={'## Main features\nOutput: 20W\nPort: Type-C\n\n## Warranty\nWarranty: 6 months'} /></label>
        <label className="label">Variants — “Name: value, value (+price), …” one group per line<textarea name="options" defaultValue={p?.options} className="field !min-h-20 font-mono text-xs" placeholder={'Applicable model: iPhone 15, iPhone 15 Pro, iPhone 15 Pro Max (+100)\nLength: 1 m, 2 m (+150)'} /></label>
        <label className="label">FAQ — “Q: …” line then “A: …” line<textarea name="faqs" defaultValue={p?.faqs} className="field !min-h-24 font-mono text-xs" placeholder={'Q: Is it MagSafe compatible?\nA: Yes, with all MagSafe chargers.'} /></label>
        <label className="label">Videos — “demo | setup | unboxing” | Title | YouTube/Facebook URL<textarea name="videos" defaultValue={p?.videos} className="field font-mono text-xs" placeholder="demo | 60-second demo | https://youtu.be/xxxxxxx" /></label>
        <div className="flex flex-wrap gap-5 text-sm">
          {([['featured', 'Featured on home', p?.featured], ['isNew', 'NEW badge', p?.isNew], ['preorder', 'Allow pre-order', p?.preorder], ['active', 'Visible in shop', p ? p.active : true]] as const).map(([n, l, v]) => (
            <label key={n} className="flex items-center gap-2"><input type="checkbox" name={n} defaultChecked={!!v} className="size-4 accent-[var(--color-forest)]" />{l}</label>
          ))}
        </div>
        <label className="label">Pre-order note (optional)<input name="preorderNote" defaultValue={p?.preorderNote} maxLength={200} placeholder="প্রি-অর্ডার পণ্য আসতে ১৫–২০ দিন সময় লাগবে।" className="field" /></label>
      </div>

      <div className="space-y-6">
        <div className="card space-y-3 p-6">
          <h2 className="text-lg font-bold text-forest">Photos — different angles</h2>
          <div className="flex flex-wrap gap-3">
            {images.map((src, i) => (
              <span key={src} className="relative">
                <img src={src} alt="" className="size-24 rounded-xl object-cover ring-1 ring-bark/10" />
                {i === 0 && <span className="chip absolute bottom-1 left-1 bg-forest text-[10px] text-cream">Main</span>}
                <button type="button" onClick={() => setImages(images.filter((x) => x !== src))} className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-bark text-cream" aria-label="Remove photo"><X className="size-3.5" /></button>
                <span className="mt-1 flex justify-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} aria-label="Move left" className="grid size-6 place-items-center rounded-full bg-sand"><ArrowLeft className="size-3" /></button>
                  <button type="button" onClick={() => navigator.clipboard?.writeText(src)} aria-label="Copy path for a colour" title="Copy path (paste in a colour line)" className="grid size-6 place-items-center rounded-full bg-sand"><Copy className="size-3" /></button>
                  <button type="button" onClick={() => move(i, 1)} aria-label="Move right" className="grid size-6 place-items-center rounded-full bg-sand"><ArrowRight className="size-3" /></button>
                </span>
              </span>
            ))}
          </div>
          <input type="file" name="newImages" multiple accept="image/jpeg,image/png,image/webp" className="text-xs file:mr-3 file:rounded-full file:border-0 file:bg-sand file:px-3 file:py-1.5 file:font-semibold" />
          <p className="text-[11px] text-muted">Up to 12 photos (front, back, side, in hand…). JPG / PNG / WebP, max 5 MB each. The first photo is the main one.</p>
        </div>
        <div className="card space-y-3 p-6">
          <h2 className="text-lg font-bold text-forest">Colours</h2>
          <label className="label">One per line: “Name #hex | +price | photo path” (price and photo optional)<textarea name="colors" value={colors} onChange={(e) => setColors(e.target.value)} className="field !min-h-24 font-mono text-xs" placeholder={'Black #1b1b1b\nBlue #2a4b8d | +100 | /uploads/blue.webp'} /></label>
          {typeof swatches === 'string' ? <p className="text-xs text-red-700">{swatches}</p> : (
            <div className="flex flex-wrap gap-2">
              {swatches.map((c) => (
                <span key={c.name} className="flex items-center gap-2 rounded-full bg-sand/60 py-1 pl-1 pr-3 text-xs">
                  <span className="size-7 overflow-hidden rounded-full ring-1 ring-bark/15" style={{ background: c.hex }}>{c.image && <img src={c.image} alt="" className="size-full object-cover" />}</span>
                  {c.name}{c.delta ? ` (${c.delta > 0 ? '+' : ''}${c.delta})` : ''}
                </span>
              ))}
            </div>
          )}
        </div>
        {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>}
        <button className="btn btn-ember w-full" disabled={pending}>{pending ? 'Saving…' : 'Save product'}</button>
      </div>
    </form>
  );
}
