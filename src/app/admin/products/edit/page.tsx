import { asc, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { db, schema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { PageHead } from '../../ui';
import { ProductForm } from './product-form';
import { deleteProduct } from '@/app/actions/admin';
import { formatColors, formatFaqs, formatOptions, formatSpecGroups } from '@/lib/product-text';

export const metadata = { title: 'Edit product' };

export default async function EditProduct({ searchParams }: PageProps<'/admin/products/edit'>) {
  await requireAdmin();
  const id = Number((await searchParams).id) || 0;
  const [brands, cats, product] = await Promise.all([
    db.select().from(schema.brands).orderBy(asc(schema.brands.name)),
    db.select().from(schema.categories).orderBy(asc(schema.categories.sort)),
    id ? db.query.products.findFirst({ where: eq(schema.products.id, id) }) : Promise.resolve(undefined),
  ]);
  if (id && !product) notFound();
  return (
    <>
      <PageHead title={product ? `Edit · ${product.name}` : 'New product'}>
        {product && (
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={product.id} />
            <button className="btn btn-outline btn-sm text-red-700">Delete / hide</button>
          </form>
        )}
      </PageHead>
      <ProductForm brands={brands.map((b) => ({ id: b.id, name: b.name }))} cats={cats.map((c) => ({ id: c.id, name: c.name }))}
        p={product ? {
          id: product.id, name: product.name, brandId: product.brandId, categoryId: product.categoryId, price: product.price, comparePrice: product.comparePrice,
          lowStockAt: product.lowStockAt, sku: product.sku ?? '', description: product.description,
          specGroups: product.specGroups.length ? formatSpecGroups(product.specGroups) : Object.entries(product.specs).map(([k, v]) => `${k}: ${v}`).join('\n'),
          keyFeatures: product.keyFeatures.join('\n'), options: formatOptions(product.options), faqs: formatFaqs(product.faqs),
          preorder: product.preorder, preorderNote: product.preorderNote ?? '',
          colors: formatColors(product.colors),
          videos: product.videos.map((v) => `${v.kind} | ${v.title} | ${v.url}`).join('\n'),
          images: product.images, featured: product.featured, isNew: product.isNew, active: product.active, stock: product.stock,
        } : null} />
    </>
  );
}
