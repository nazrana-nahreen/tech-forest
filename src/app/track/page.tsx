import type { Metadata } from 'next';
import { TrackForm } from './track-form';

export const metadata: Metadata = { title: 'Track order, repair or project' };

export default async function Track({ searchParams }: PageProps<'/track'>) {
  const sp = await searchParams;
  const type = ['order', 'repair', 'project'].includes(String(sp.type)) ? String(sp.type) : 'order';
  return (
    <>
      <section className="logs">
        <div className="mx-auto max-w-7xl px-4 py-9 lg:px-6">
          <p className="eyebrow !text-amber">Tracking</p>
          <h1 className="mt-2 text-4xl font-bold md:text-5xl">Where’s my stuff?</h1>
          <p className="mt-2 text-cream/75">Track an order (TF-), a repair (RP-) or a student project (PJ-) with the email you used.</p>
        </div>
      </section>
      <TrackForm type={type} code={typeof sp.code === 'string' ? sp.code : ''} />
    </>
  );
}
