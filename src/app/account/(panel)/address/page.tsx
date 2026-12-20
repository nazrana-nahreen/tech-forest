import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { Addresses } from '../forms';
import { PanelHead } from '../ui';

export const metadata: Metadata = { title: 'Addresses' };

export default async function AddressPage() {
  const u = await requireUser();
  const list = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, u.id)).orderBy(desc(schema.addresses.isDefault), desc(schema.addresses.id));
  return (
    <>
      <PanelHead title="Addresses" crumb="Addresses" />
      <Addresses list={list.map((a) => ({ id: a.id, label: a.label, name: a.name, phone: a.phone, address: a.address, district: a.district, isDefault: a.isDefault }))} defaults={{ name: u.name, phone: u.phone ?? '', district: u.district ?? '' }} />
    </>
  );
}
