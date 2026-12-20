import type { Metadata } from 'next';
import { CompareView } from './compare-view';

export const metadata: Metadata = { title: 'Compare products' };

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <p className="eyebrow">Side by side</p>
      <h1 className="mt-2 text-4xl font-bold text-forest">Compare products</h1>
      <p className="mt-2 text-muted">Add up to 4 products with the compare button on any product.</p>
      <CompareView />
    </div>
  );
}
