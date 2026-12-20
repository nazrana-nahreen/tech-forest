import { T } from '@/components/lang';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, MapPin, Phone } from 'lucide-react';

const Facebook = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14.2 2C11 2 10.3 4.3 10.3 5.9v2.6H8V12h2.3v10H14V12h2.7l.4-3.5z" /></svg>
);
const YouTube = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.800 4.700 12 4.700 12 4.700s-6.800 0-8.500.5a2.800 2.800 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 4.800 2.800 2.800 0 0 0 2 2c1.700.5 8.500.5 8.500.5s6.800 0 8.500-.5a2.800 2.800 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-4.800zM9.800 15.300V8.700l5.700 3.300z" /></svg>
);
const WhatsApp = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1-1.5-.7-2.6-1.4-3.6-3.1-.3-.5.3-.4.8-1.4.1-.2 0-.3 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" /></svg>
);
import { SHOP } from '@/lib/utils';
import { FooterForm } from './footer-form';

type Links = [label: string, href: string][];
const COLUMNS: [string, Links][] = [
  ['Products', [['Headphones', '/accessories?category=headphones'], ['Earbuds', '/accessories?category=earbuds'], ['Speakers', '/accessories?category=speakers'], ['Chargers', '/accessories?category=chargers'], ['Power banks', '/accessories?category=power-banks'], ['Cables', '/accessories?category=cables'], ['Smart watches', '/accessories?category=smart-watches'], ['All accessories', '/accessories']]],
  ['Services', [['Mobile servicing', '/servicing?device=mobile'], ['Laptop servicing', '/servicing?device=laptop'], ['Desktop servicing', '/servicing?device=desktop'], ['Home pickup repair', '/servicing?pickup=1#book'], ['Build a project', '/building'], ['Track order or repair', '/track'], ['Offers', '/offers']]],
  ['About', [['About us', '/info/about'], ['Online delivery', '/info/delivery'], ['Refund & return', '/info/returns'], ['Warranty policy', '/warranty'], ['EMI terms', '/info/emi'], ['Points policy', '/info/points'], ['Privacy policy', '/info/privacy'], ['Terms & conditions', '/info/terms']]],
];

const PAY: [string, string, boolean][] = [
  ['bkash', 'bKash', true], ['nagad', 'Nagad', true], ['visa', 'Visa', false],
];

export function Footer() {
  const wa = SHOP.whatsapp.replace(/\D/g, '');
  return (
    <footer className="mt-auto bg-forest text-cream">
      <div className="mx-auto max-w-7xl px-4 pb-5 pt-5 lg:px-6">
        <div className="grid grid-cols-2 border-cream/25 max-lg:gap-y-7 lg:grid-cols-[1fr_1fr_1fr_1.25fr_1.5fr] lg:border-l">
          {COLUMNS.map(([title, links]) => (
            <Column key={title} title={title}>
              <ul className="space-y-1.5 text-[13.5px] text-cream/85">{links.map(([l, h]) => <li key={h}><Link href={h} className="transition hover:text-amber"><T>{l}</T></Link></li>)}</ul>
            </Column>
          ))}
          <Column title="Support">
            <div className="space-y-3 text-[13.5px]">
              <a href={`tel:${SHOP.phone.replace(/[^\d+]/g, '')}`} className="group flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-amber" /><span><b className="block text-base group-hover:text-amber">{SHOP.phone}</b><span className="text-xs text-cream/70"><T>{SHOP.hours}</T></span></span></a>
              <Link href="/stores" className="group flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-amber" /><span><b className="block group-hover:text-amber"><T>Find our store</T></b><span className="text-xs text-cream/70"><T>{SHOP.address}</T></span></span></Link>
              <a href={`mailto:${SHOP.email}`} className="group flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-amber" /><span className="break-all group-hover:text-amber">{SHOP.email}</span></a>
            </div>
          </Column>
          <Column title="Contact us" wide><FooterForm /></Column>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-cream/25 py-3.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="mr-1 text-xs font-normal text-cream/60"><T>Pay with</T></span>
            <span className="rounded-md bg-cream/90 px-2 py-1 text-bark"><T>Cash on delivery</T></span>
            {PAY.map(([f, name, round]) => (
              <span key={f} title={name} className={round ? 'grid size-10 place-items-center rounded-full bg-white shadow' : 'grid h-10 w-16 place-items-center rounded-md bg-white px-2 shadow'}>
                <Image src={`/images/pay/${f}.png`} alt={name} width={round ? 40 : 56} height={round ? 40 : 32} className={round ? 'size-10 rounded-full' : 'max-h-7 w-auto object-contain'} />
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            {wa && <Social href={`https://wa.me/${wa}`} label="Chat on WhatsApp" hover="hover:bg-[#25d366] hover:text-white"><WhatsApp className="size-5" /></Social>}
            {SHOP.facebook && <Social href={SHOP.facebook} label="Tech Forest on Facebook" hover="hover:bg-[#1877f2] hover:text-white"><Facebook className="size-5" /></Social>}
            {SHOP.youtube && <Social href={SHOP.youtube} label="Tech Forest on YouTube" hover="hover:bg-[#ff0000] hover:text-white"><YouTube className="size-5" /></Social>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-cream/70">
          <p className="flex items-center gap-2 font-nav text-xl font-extrabold uppercase text-cream"><Image src="/images/logo.webp" alt="" width={40} height={40} className="size-10 rounded-full ring-1 ring-cream/30" /><T>Tech Forest</T></p>
          <p>© {new Date().getFullYear()} <T>Tech Forest | All rights reserved</T></p>
          <div className="sm:text-right">
            <p><T>Accessories · Servicing · Student projects</T></p>
            <p className="mt-0.5 text-[11px] text-cream/55"><T>Developed by Nazrana Nahreen</T></p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Column({ title, wide = false, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`px-2.5 lg:border-r lg:border-cream/25 ${wide ? 'max-lg:col-span-2' : ''}`}>
      <h4 className="mb-2.5 border-b border-cream/25 pb-1 text-[17px] font-semibold"><T>{title}</T></h4>
      {children}
    </div>
  );
}

function Social({ href, label, hover = 'hover:bg-amber hover:text-bark', children }: { href: string; label: string; hover?: string; children: React.ReactNode }) {
  return (
    <a href={href} aria-label={label} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
      title={label} className={`grid size-11 place-items-center rounded-full bg-cream/10 transition hover:-translate-y-0.5 ${hover}`}>
      {children}
    </a>
  );
}
