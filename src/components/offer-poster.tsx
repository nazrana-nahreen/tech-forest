import { T } from '@/components/lang';
import Image from 'next/image';
import type { Offer } from '@/lib/db/schema';
import { cn, fmtDate } from '@/lib/utils';

const THEMES: Record<string, string> = {
  forest: 'from-forest via-forest-deep to-[#0b1d10]',
  ember: 'from-ember via-[#b8461a] to-bark-deep',
  bark: 'from-bark via-bark-deep to-[#1a0f08]',
};

/** The offer's uploaded banner, or a generated poster in the shop's colours. */
export function OfferPoster({ offer, className }: { offer: Pick<Offer, 'title' | 'summary' | 'banner' | 'theme' | 'startsAt' | 'endsAt'>; className?: string }) {
  if (offer.banner) return <img src={offer.banner} alt={offer.title} className={cn('w-full rounded-2xl object-cover', className)} />;
  return (
    <div className={cn('relative isolate flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-7 text-cream', THEMES[offer.theme] ?? THEMES.forest, className)}>
      <div className="rings absolute -right-24 -top-24 -z-10 size-80 opacity-40" />
      <div className="rings absolute -bottom-32 -left-20 -z-10 size-72 opacity-25" />
      <div className="flex items-center justify-between">
        <Image src="/images/logo.webp" alt="" width={52} height={52} className="rounded-full ring-2 ring-cream/30" />
        <span className="rounded-full bg-cream/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[.2em] backdrop-blur"><T>Tech Forest offer</T></span>
      </div>
      <div>
        <p className="font-display text-[clamp(2rem,6vw,3.6rem)] font-bold leading-[0.95]"><T>{offer.title}</T></p>
        <p className="mt-3 line-clamp-3 max-w-sm text-sm text-cream/80"><T>{offer.summary}</T></p>
      </div>
      <p className="text-xs font-semibold text-amber"><T>{fmtDate(offer.startsAt)}</T> – <T>{fmtDate(offer.endsAt)}</T></p>
    </div>
  );
}
