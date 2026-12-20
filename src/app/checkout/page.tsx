import { T } from '@/components/lang';
import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { realEmail, requireUser } from '@/lib/auth';
import { onlinePaymentEnabled } from '@/lib/sslcommerz';
import { deliveryInfo } from '@/lib/codes';
import { CheckoutForm } from './checkout-form';

export const metadata: Metadata = { title: 'Checkout' };

export default async function Checkout({ searchParams }: PageProps<'/checkout'>) {
  const sp = await searchParams;
  // members only: a guest logs in or registers first and then comes straight back here
  const user = await requireUser(sp.pay === 'online' ? '/checkout?pay=online' : '/checkout');
  const addresses = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, user.id)).orderBy(desc(schema.addresses.isDefault), desc(schema.addresses.id));
  return (
    <>
      <section className="logs">
        <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
          <p className="eyebrow !text-amber"><T>Checkout</T></p>
          <h1 className="mt-2 text-4xl font-bold md:text-5xl"><T>Almost yours.</T></h1>
        </div>
      </section>
      <CheckoutForm
        defaults={{ name: user.name ?? '', email: realEmail(user.email), phone: user.phone ?? '', district: user.district ?? '' }}
        addresses={addresses.map((a) => ({ id: a.id, label: a.label, name: a.name, phone: a.phone, address: a.address, district: a.district }))}
        online={onlinePaymentEnabled()}
        preferOnline={sp.pay === 'online'}
        delivery={deliveryInfo()}
      />
    </>
  );
}
