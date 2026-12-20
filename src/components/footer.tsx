import Link from 'next/link';
import Image from 'next/image';
import { Mail, MapPin, Phone } from 'lucide-react';

const Facebook = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14.2 2C11 2 10.3 4.3 10.3 5.9v2.6H8V12h2.3v10H14V12h2.7l.4-3.5z" /></svg>
);
const WhatsApp = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1-1.5-.7-2.6-1.4-3.6-3.1-.3-.5.3-.4.8-1.4.1-.2 0-.3 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" /></svg>
);
import { SHOP } from '@/lib/utils';

const ABOUT: [string, string][] = [
  ['About us', '/info/about'], ['Online delivery', '/info/delivery'], ['Refund & return policy', '/info/returns'],
  ['Warranty policy', '/warranty'], ['EMI terms', '/info/emi'], ['Points policy', '/info/points'],
  ['Privacy policy', '/info/privacy'], ['Terms & conditions', '/info/terms'], ['Offers', '/offers'],
  ['Home pickup repair', '/servicing?pickup=1#book'], ['Build a project', '/building'], ['Contact us', '/contact'],
];

const PAY: [string, string, boolean][] = [
  ['bkash', 'bKash', true], ['rocket', 'Rocket', true], ['nagad', 'Nagad', true], ['upay', 'Upay', true],
  ['visa', 'Visa', false], ['mastercard', 'Mastercard', false],
];

export function Footer() {
  const wa = SHOP.whatsapp.replace(/\D/g, '');
  return (
    <footer className="logs mt-auto">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-16 lg:px-6">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr_1fr]">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[.3em] text-cream">Support</h4>
            <a href={`tel:${SHOP.phone.replace(/[^\d+]/g, '')}`} className="group mt-6 flex items-center gap-4 rounded-full border border-cream/20 px-5 py-3 transition hover:border-amber">
              <Phone className="size-5 shrink-0" />
              <span className="border-l border-cream/20 pl-4"><span className="block text-xs text-cream/60">{SHOP.hours}</span><b className="text-xl text-amber">{SHOP.phone}</b></span>
            </a>
            <Link href="/stores" className="group mt-4 flex items-center gap-4 rounded-full border border-cream/20 px-5 py-3 transition hover:border-amber">
              <MapPin className="size-5 shrink-0 transition group-hover:animate-bounce" />
              <span className="border-l border-cream/20 pl-4"><span className="block text-xs text-cream/60">Store locator · Google Map</span><b className="text-xl text-amber">Find our store</b></span>
            </Link>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[.3em] text-cream">About us</h4>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-cream/70 sm:grid-cols-3">
              {ABOUT.map(([l, h]) => <li key={h}><Link href={h} className="transition hover:text-amber">{l}</Link></li>)}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[.3em] text-cream">Stay connected</h4>
            <div className="mt-6 flex items-center gap-3">
              <Image src="/images/logo.webp" alt="" width={48} height={48} className="rounded-full ring-2 ring-cream/15" />
              <p className="font-display text-xl font-bold">Tech Forest</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-cream/70">{SHOP.address}</p>
            <p className="mt-3 text-xs font-semibold text-cream/60">Email:</p>
            <a href={`mailto:${SHOP.email}`} className="text-sm text-amber hover:underline">{SHOP.email}</a>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-cream/15 py-5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="mr-1 text-xs font-normal text-cream/60">Pay with</span>
            <span className="rounded-md bg-cream/90 px-2 py-1 text-bark">Cash on delivery</span>
            {PAY.map(([f, name, round]) => (
              <span key={f} title={name} className={round ? 'grid size-10 place-items-center rounded-full bg-white shadow' : 'grid h-10 w-16 place-items-center rounded-md bg-white px-2 shadow'}>
                <Image src={`/images/pay/${f}.png`} alt={name} width={round ? 40 : 56} height={round ? 40 : 32} className={round ? 'size-10 rounded-full' : 'max-h-7 w-auto object-contain'} />
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            {wa && <Social href={`https://wa.me/${wa}`} label="Chat on WhatsApp" hover="hover:bg-[#25d366] hover:text-white"><WhatsApp className="size-5" /></Social>}
            {SHOP.facebook && <Social href={SHOP.facebook} label="Tech Forest on Facebook" hover="hover:bg-[#1877f2] hover:text-white"><Facebook className="size-5" /></Social>}
            <Social href={`mailto:${SHOP.email}`} label="Email"><Mail className="size-5" /></Social>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-2 text-xs text-cream/55">
          <p>© {new Date().getFullYear()} Tech Forest | All rights reserved</p>
          <p>Accessories · Servicing · Student projects</p>
        </div>
      </div>
    </footer>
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
