import { T } from '@/components/lang';
import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';

/** The path bar at the top of every inner page. The last item is the page itself. */
export function Crumbs({ items, heading = false }: { items: [label: string, href?: string][]; heading?: boolean }) {
  const Last = heading ? 'h1' : 'span';
  return (
    <div className="bg-paper">
      <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-4 py-2.5 lg:px-6">
        <div className="relative flex min-h-11 items-center border-y border-ink/25 pl-10 sm:justify-center sm:px-12">
          <Image src="/images/logo.webp" alt="" width={32} height={32} loading="eager" className="absolute left-0 top-1/2 size-8 -translate-y-1/2 rounded-full" />
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 py-1.5 text-[13px] text-muted">
            <Link href="/" className="font-semibold text-forest hover:text-ember"><T>Home</T></Link>
            {items.map(([label, href], i) => (
              <Fragment key={label + i}>
                <span aria-hidden="true">/</span>
                {href && i < items.length - 1 ? <Link href={href} className="font-semibold text-forest hover:text-ember"><T>{label}</T></Link> : <Last className="font-sans text-[13px] font-normal tracking-normal"><T>{label}</T></Last>}
              </Fragment>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}

/** Dark band with the page name in a box, for information pages. */
export function PageBanner({ title, text }: { title: string; text?: string }) {
  return (
    <section className="logs">
      <div className="mx-auto max-w-7xl px-4 py-9 text-center md:py-12">
        <h1 className="mx-auto w-fit bg-forest-deep/85 px-6 py-3 font-nav text-3xl font-bold uppercase tracking-[.06em] ring-1 ring-cream/15 md:px-10 md:text-4xl"><T>{title}</T></h1>
        {text && <p className="mx-auto mt-4 max-w-2xl text-sm text-cream/85"><T>{text}</T></p>}
      </div>
    </section>
  );
}
