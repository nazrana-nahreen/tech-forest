'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GitCompareArrows, MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from './cart-provider';

/** Floating buttons (WhatsApp for everyone; compare and cart once logged in). */
export function FloatingDock({ whatsapp }: {
  whatsapp: string;
}) {
  const tr = useT();
  const { member, count, compare, setOpen } = useCart();
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  const btn = 'relative grid w-[62px] place-items-center gap-0.5 rounded-2xl py-2 text-[9.5px] font-bold uppercase tracking-wide shadow-lift transition hover:-translate-y-0.5';

  return (
    <>
      <div className="fixed bottom-4 right-3 z-30 flex flex-col gap-2">
        {whatsapp && (
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label={tr("Chat on WhatsApp")} className={`${btn} bg-[#25d366] text-white`}>
            <MessageCircle className="size-5" /><T>Chat</T>
          </a>
        )}
        {member && (
          <>
            <Link href="/compare" aria-label={tr(`Compare (${compare.length})`)} className={`${btn} bg-forest-deep text-cream`}>
              <GitCompareArrows className="size-5" /><T>Compare</T>
              <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ember text-[10px] text-white">{compare.length}</span>
            </Link>
            <button onClick={() => setOpen(true)} aria-label={tr(`Cart (${count})`)} className={`${btn} bg-forest-deep text-cream`}>
              <ShoppingBag className="size-5" /><T>Cart</T>
              <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ember text-[10px] text-white">{count}</span>
            </button>
          </>
        )}
      </div>
    </>
  );
}
