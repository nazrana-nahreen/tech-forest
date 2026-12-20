import { Crumbs, PageBanner } from '@/components/crumbs';
import type { Metadata } from 'next';
import { StoreCard } from '@/components/store-map';

export const metadata: Metadata = { title: 'Find our store' };

export default function Stores() {
  return (
    <>
      <Crumbs items={[['Find our store']]} />
      <PageBanner title="Find our store" text="See the gadgets in person, get a free device check-up, or drop off a repair. Tap “Get directions” for live navigation from where you are." />
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 lg:px-6">
      <div><StoreCard /></div>
    </div>
    </>
  );
}
