import { T } from '@/components/lang';
import type { Metadata } from 'next';
import { CompareView } from './compare-view';

export const metadata: Metadata = { title: 'Compare products' };

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <p className="eyebrow"><T>Side by side</T></p>
      <h1 className="mt-2 text-4xl font-bold text-forest"><T>Compare products</T></h1>
      <p className="mt-2 text-muted"><T>Add up to 4 products with the compare button on any product.</T></p>
      <CompareView />
    </div>
  );
}
