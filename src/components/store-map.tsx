import { T } from '@/components/lang';
import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { SHOP, mapDirections, mapEmbed, mapLink } from '@/lib/utils';

/** Real Google Map of the shop (no API key needed) + directions button. */
export function StoreCard({ compact }: { compact?: boolean }) {
  return (
    <div className="grid overflow-hidden rounded-3xl bg-paper shadow-soft ring-1 ring-bark/10 md:grid-cols-[1fr_1.3fr]">
      <div className="flex flex-col p-6 md:p-8">
        <span className="chip w-fit bg-forest text-cream"><T>Main shop</T></span>
        <h3 className="mt-3 font-display text-3xl font-bold text-forest"><T>Tech Forest</T></h3>
        <ul className="mt-4 space-y-3 text-sm">
          <li className="flex gap-3"><MapPin className="size-5 shrink-0 text-ember" /><T>{SHOP.address}</T></li>
          <li className="flex gap-3"><Clock className="size-5 shrink-0 text-ember" /><T>{SHOP.hours}</T></li>
          <li className="flex gap-3"><Phone className="size-5 shrink-0 text-ember" /><a href={`tel:${SHOP.phone.replace(/[^\d+]/g, '')}`} className="font-semibold hover:text-forest">{SHOP.phone}</a></li>
        </ul>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <a href={mapDirections(SHOP.map)} target="_blank" rel="noopener noreferrer" className="btn btn-ember"><Navigation className="size-4" /> <T>Get directions</T></a>
          <a href={mapLink(SHOP.map)} target="_blank" rel="noopener noreferrer" className="btn btn-outline text-forest"><T>Open in Google Maps</T></a>
        </div>
      </div>
      <iframe title="Tech Forest on Google Maps" src={mapEmbed(SHOP.map)} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        className={compact ? 'h-72 w-full border-0 md:h-full' : 'h-80 w-full border-0 md:h-[460px]'} />
    </div>
  );
}
