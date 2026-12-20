import Link from 'next/link';
import type { Metadata } from 'next';
import { StoreCard } from '@/components/store-map';

export const metadata: Metadata = { title: 'Find our store' };

export default function Stores() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <nav className="text-xs text-muted"><Link href="/" className="hover:text-forest">Home</Link> / <span className="text-ink">Find our store</span></nav>
      <p className="eyebrow mt-6">Visit us</p>
      <h1 className="mt-2 text-4xl font-bold text-forest md:text-5xl">Find our store</h1>
      <p className="mt-2 max-w-xl text-muted">Come see the gadgets in person, get a free device check-up, or drop off a repair. Tap “Get directions” for live navigation from where you are.</p>
      <div className="mt-8"><StoreCard /></div>
    </div>
  );
}
