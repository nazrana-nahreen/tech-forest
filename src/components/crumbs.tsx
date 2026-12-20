import { T } from '@/components/lang';
import { Fragment } from 'react';
import Link from 'next/link';

/** Pine made of stripes: the marker at the start of every path bar. */
export function Pine({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 44" className={className} aria-hidden="true" fill="currentColor">
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${20 - (i + 1) * 3} ${4 + i * 6}h${(i + 1) * 6}l1.6 3.4H${20 - (i + 1) * 3 - 1.6}z`} />)}
      <path d="M18 41h4v3h-4z" />
    </svg>
  );
}

/** The path bar at the top of every inner page. The last item is the page itself. */
export function Crumbs({ items, heading = false }: { items: [label: string, href?: string][]; heading?: boolean }) {
  const Last = heading ? 'h1' : 'span';
  return (
    <div className="bg-paper">
      <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-4 py-2.5 lg:px-6">
        <div className="relative flex min-h-11 items-center border-y border-ink/25 pl-9 sm:justify-center sm:px-12">
          <Pine className="absolute left-0 top-1/2 h-8 -translate-y-1/2 text-forest" />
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
