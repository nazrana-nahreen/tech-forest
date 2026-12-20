import { Crumbs, PageBanner } from '@/components/crumbs';
import type { Metadata } from 'next';
import { TrackForm } from './track-form';

export const metadata: Metadata = { title: 'Track order, repair or project' };

export default async function Track({ searchParams }: PageProps<'/track'>) {
  const sp = await searchParams;
  const type = ['order', 'repair', 'project'].includes(String(sp.type)) ? String(sp.type) : 'order';
  return (
    <>
      <Crumbs items={[['Track your order']]} />
      <PageBanner title="Track your order" text="Track an order (TF-), a repair (RP-) or a student project (PJ-) with the mobile number or email you used." />
      <TrackForm type={type} code={typeof sp.code === 'string' ? sp.code : ''} />
    </>
  );
}
