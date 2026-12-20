import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SHOP } from '@/lib/utils';
import { feeInside, feeOutside, freeOver, pickupFee } from '@/lib/codes';

type Page = { title: string; intro: string; sections: { h: string; p: string[] }[] };

function pages(): Record<string, Page> {
  return {
    about: {
      title: 'About Tech Forest',
      intro: `Tech Forest is a gadget accessories and device servicing shop in ${SHOP.district}. We sell genuine accessories, repair mobiles, laptops and desktops, and help students build their electronics projects.`,
      sections: [
        { h: 'What we do', p: ['Accessories — chargers, cables, cases, audio, smart watches and more, with brand warranty.', 'Servicing — mobile, laptop and desktop repair with free diagnosis and a clear quote before any work.', 'Build a Project — components, kits and guidance for school, college and university projects.'] },
        { h: 'Visit us', p: [SHOP.address, SHOP.hours, `Phone: ${SHOP.phone}`] },
      ],
    },
    delivery: {
      title: 'Delivery policy',
      intro: 'We deliver to all 64 districts of Bangladesh.',
      sections: [
        { h: 'Charges', p: [`Inside ${SHOP.district}: ৳${feeInside()} · 1–2 days.`, `Outside ${SHOP.district}: ৳${feeOutside()} · 3–5 days.`, `Free delivery on orders over ৳${freeOver()}.`, 'Shop pickup is always free.'] },
        { h: 'Cash on delivery', p: ['Pay when the parcel arrives. Please check the product in front of the rider when possible.'] },
        { h: 'Pre-orders', p: ['Pre-order items usually arrive in 15–20 days. We call you as soon as your item is ready to ship.'] },
      ],
    },
    returns: {
      title: 'Return & replacement',
      intro: '7-day replacement for products that arrive damaged, faulty or different from what you ordered.',
      sections: [
        { h: 'How to claim', p: ['Record an unboxing video when you open the parcel.', 'Contact us within 7 days with your order code and the video.', 'We replace the item, or refund if a replacement is not available.'] },
        { h: 'Not covered', p: ['Physical or water damage after delivery.', 'Items missing their box, accessories or warranty card.'] },
      ],
    },
    emi: {
      title: 'EMI',
      intro: 'Buy products over ৳5,000 in easy monthly instalments with supported credit cards.',
      sections: [
        { h: 'How it works', p: ['Choose online payment at checkout and pay with a supported credit card.', 'Instalment terms (3–12 months) depend on your card’s bank.', 'The EMI amount shown on product pages is an estimate on the regular price.'] },
      ],
    },
    points: {
      title: 'Forest points',
      intro: 'Earn 1 point for every ৳100 you spend on delivered orders.',
      sections: [
        { h: 'Using points', p: ['Your points are shown in your account under “Forest points”.', 'Points can be redeemed at the shop counter. Online redemption is coming soon.'] },
      ],
    },
    'home-pickup': {
      title: 'Home pickup repair',
      intro: 'Can’t come to the shop? Our vehicle collects your device from home, we repair it, and deliver it back.',
      sections: [
        { h: 'Steps', p: ['Book online and choose “Home pickup” with your address and a time slot.', 'Our team collects the device and gives you a receipt.', 'We diagnose, send you a quote and repair after your approval.', 'We deliver the device back to your door.'] },
        { h: 'Charge', p: [`৳${pickupFee()} for pickup and return (free for warranty claims on products bought from us).`] },
      ],
    },
    privacy: {
      title: 'Privacy policy',
      intro: 'We only collect what we need to deliver your orders and repairs.',
      sections: [
        { h: 'What we store', p: ['Name, mobile number, optional email, delivery addresses, orders and repair bookings.', 'Student details you choose to add for student offers.', 'Passwords are stored hashed; we never see them.'] },
        { h: 'What we never do', p: ['We never sell your data.', 'Purchase pop-ups on the site show only a district and product — never your name or number.'] },
      ],
    },
    terms: {
      title: 'Terms & conditions',
      intro: 'By ordering from Tech Forest you agree to these terms.',
      sections: [
        { h: 'Orders', p: ['Prices and stock are confirmed when you place the order.', 'We may call you to confirm an order before shipping.'] },
        { h: 'Repairs', p: ['Diagnosis is free. Work starts only after you approve the quote.', 'Repairs carry a 30-day warranty on parts and labour.', 'Devices not collected within 60 days of completion may be disposed of after notice.'] },
      ],
    },
  };
}

export function generateStaticParams() {
  return Object.keys(pages()).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: PageProps<'/info/[slug]'>): Promise<Metadata> {
  return { title: pages()[(await params).slug]?.title ?? 'Info' };
}

export default async function Info({ params }: PageProps<'/info/[slug]'>) {
  const { slug } = await params;
  const p = pages()[slug];
  if (!p) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <nav className="text-xs text-muted"><Link href="/" className="hover:text-forest">Home</Link> / <span className="text-ink">{p.title}</span></nav>
      <h1 className="mt-6 text-4xl font-bold text-forest">{p.title}</h1>
      <p className="mt-3 text-lg text-bark/80">{p.intro}</p>
      {p.sections.map((s) => (
        <section key={s.h} className="mt-8 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5">
          <h2 className="font-sans text-xl font-semibold">{s.h}</h2>
          <ul className="mt-3 space-y-2 text-bark/85">{s.p.map((t) => <li key={t} className="flex gap-2"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ember" />{t}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
