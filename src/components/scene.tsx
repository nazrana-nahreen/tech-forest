'use client';
import { T, useT } from '@/components/lang';
/* Products standing on shelves and steps, like a photo studio set. All positions are units of a 600 x 440 stage. */
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';
import type { ProductCard as Card } from '@/lib/queries';
import { cn, discount, priceText } from '@/lib/utils';
import { ProductArt } from './product-art';

const W = 600, H = 440;
/** x = centre, y = the floor it stands on (from the top), w = width */
type Item = { icon: string; name?: string; hex: string; x: number; y: number; w: number };
type Enter = 'rise' | 'sides' | 'drop' | 'turn';
type StudioSet = { shapes: ReactNode; items: Item[]; enter: Enter };

const START = {
  rise: () => ({ opacity: 0, x: 0, y: 90, scale: 1, rotate: 0 }),
  sides: (i: number) => ({ opacity: 0, x: i % 2 ? 160 : -160, y: 0, scale: 1, rotate: 0 }),
  drop: () => ({ opacity: 0, x: 0, y: -150, scale: 1, rotate: 0 }),
  turn: (i: number) => ({ opacity: 0, x: 0, y: 0, scale: 0.5, rotate: i % 2 ? 40 : -40 }),
};

/** One step of the set: a lit top and a darker front. */
const Step = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <g><path d={`M${x} ${y}h${w}V${H}H${x}z`} fill="#ccd7c8" /><path d={`M${x} ${y}h${w}v12H${x}z`} fill="#f6f8f4" /><path d={`M${x + w - 5} ${y}h5V${H}h-5z`} fill="#000" opacity=".05" /></g>
);
const Drum = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g><path d={`M${x - r} ${y}V${H}h${r * 2}V${y}z`} fill="#ccd7c8" /><path d={`M${x + r * 0.45} ${y}V${H}h${r * 0.55}V${y}z`} fill="#000" opacity=".05" /><ellipse cx={x} cy={y} rx={r} ry={r * 0.2} fill="#f6f8f4" /></g>
);

const SETS = {
  audio: {
    enter: 'rise', shapes: <><Step x={0} y={385} w={200} /><Step x={195} y={300} w={225} /><Step x={415} y={345} w={185} /></>,
    items: [{ icon: 'headphones', hex: '#24302a', x: 100, y: 393, w: 178 }, { icon: 'speaker', hex: '#d9622a', x: 258, y: 308, w: 175 }, { icon: 'earbuds', hex: '#e9ebe6', x: 360, y: 308, w: 112 }, { icon: 'headphones', hex: '#e2d9c8', x: 508, y: 353, w: 158 }],
  },
  power: {
    enter: 'sides', shapes: <><ellipse cx="300" cy="520" rx="390" ry="205" fill="#f6f8f4" /><ellipse cx="300" cy="536" rx="390" ry="205" fill="#ccd7c8" /></>,
    items: [{ icon: 'cable', hex: '#d9622a', x: 88, y: 378, w: 140 }, { icon: 'powerbank', hex: '#2f3a36', x: 212, y: 336, w: 178 }, { icon: 'charger', hex: '#eceee9', x: 330, y: 330, w: 135 }, { icon: 'powerbank', name: 'mag', hex: '#3f6b4a', x: 436, y: 345, w: 150 }, { icon: 'cable', hex: '#33403a', x: 535, y: 385, w: 118 }],
  },
  desk: {
    enter: 'drop', shapes: <><path d="M0 305h600v12H0z" fill="#f6f8f4" /><path d="M0 317h600v50H0z" fill="#d2dccf" /><path d="M0 367h600v12H0z" fill="#f6f8f4" /><path d="M0 379h600v61H0z" fill="#c6d2c2" /></>,
    items: [{ icon: 'lamp', hex: '#24553a', x: 128, y: 313, w: 235 }, { icon: 'lamp', name: 'clip', hex: '#e9ebe6', x: 480, y: 313, w: 165 }, { icon: 'keyboard', hex: '#39433e', x: 285, y: 408, w: 235 }, { icon: 'mouse', hex: '#d9622a', x: 450, y: 412, w: 92 }],
  },
  wear: {
    enter: 'turn', shapes: <><Drum x={110} y={360} r={88} /><Drum x={300} y={285} r={82} /><Drum x={490} y={345} r={86} /></>,
    items: [{ icon: 'watch', hex: '#b9794a', x: 110, y: 366, w: 180 }, { icon: 'watch', hex: '#2a5a36', x: 300, y: 291, w: 205 }, { icon: 'case', hex: '#d9622a', x: 455, y: 351, w: 150 }, { icon: 'case', name: 'glass', hex: '#39433e', x: 532, y: 353, w: 132 }],
  },
} satisfies Record<string, StudioSet>;
export type SetName = keyof typeof SETS;

export function Scene({ name, className }: { name: SetName; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '-12% 0px' });
  const { shapes, items, enter }: StudioSet = SETS[name];
  return (
    <div ref={ref} className={cn('relative w-full overflow-hidden', className)} style={{ aspectRatio: `${W} / ${H}` }} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full">{shapes}</svg>
      {items.map((it, i) => (
        <motion.div key={i} className="absolute" initial={START[enter](i)} animate={seen ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 } : undefined}
          transition={{ delay: 0.12 + i * 0.11, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{ left: `${((it.x - it.w / 2) / W) * 100}%`, width: `${(it.w / W) * 100}%`, top: `${((it.y - it.w * 0.94) / H) * 100}%` }}>
          <div className="transition-transform duration-500 group-hover:-translate-y-1.5" style={{ transitionDelay: `${i * 50}ms` }}><ProductArt icon={it.icon} name={it.name} hex={it.hex} className="block w-full" /></div>
        </motion.div>
      ))}
    </div>
  );
}

/* ---------------- big cards, two in a row ---------------- */
export function SceneCard({ title, text, href, set, image }: { title: string; text: string; href: string; set?: SetName; image?: { src: string; over?: string; w: number; h: number } }) {
  return (
    <Link href={href} className="shelf group relative flex flex-col justify-between overflow-hidden rounded-2xl shadow-soft ring-1 ring-forest/5 transition-shadow hover:shadow-lift">
      <span className="relative z-10 block px-5 pt-6 text-center">
        <span className="block text-xl font-semibold text-ink group-hover:text-forest"><T>{title}</T></span>
        <span className="mx-auto mt-1 block max-w-sm text-[13px] text-muted"><T>{text}</T></span>
      </span>
      {set && <Scene name={set} className="-mt-4 md:-mt-10" />}
      {image && (
        <motion.span className="relative mx-auto mb-4 mt-2 block w-[78%]" initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <Image src={image.src} alt="" width={image.w} height={image.h} sizes="(min-width: 768px) 480px, 80vw" className="h-auto w-full" />
          {image.over && <Image src={image.over} alt="" width={image.w} height={image.h} sizes="(min-width: 768px) 480px, 80vw" className="animate-float absolute inset-0 h-auto w-full" />}
        </motion.span>
      )}
    </Link>
  );
}

/* ---------------- tabs with a set and six products ---------------- */
export type ShowTab = { key: SetName; label: string; title: string; copy: string; cta: string; href: string; items: Card[] };
export function ShowcaseTabs({ tabs }: { tabs: ShowTab[] }) {
  const tr = useT();
  const [at, setAt] = useState(0);
  const [hold, setHold] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { margin: '-25% 0px' });
  useEffect(() => {
    if (hold || !seen) return;
    const id = setInterval(() => setAt((n) => (n + 1) % tabs.length), 7000);
    return () => clearInterval(id);
  }, [hold, seen, tabs.length]);
  const t = tabs[at];
  return (
    <section ref={ref} className="shelf overflow-hidden" onPointerEnter={() => setHold(true)} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHold(false); }} onFocus={() => setHold(true)}>
      <div className="mx-auto max-w-7xl px-4 pb-8 lg:px-6">
        <div role="tablist" aria-label={tr("Featured products")} className="no-scrollbar flex gap-6 overflow-x-auto border-b border-forest/20 pt-4 sm:justify-center sm:gap-9">
          {tabs.map((x, i) => (
            <button key={x.key} role="tab" aria-selected={i === at} onClick={() => { setAt(i); setHold(true); }}
              className={cn('relative whitespace-nowrap border-b-[3px] pb-2.5 pt-1 text-sm font-medium transition-colors', i === at ? 'border-forest text-ink' : 'border-transparent text-muted hover:text-ink')}>
              <T>{x.label}</T>
            </button>
          ))}
        </div>
        <div key={t.key} role="tabpanel">
          <div className="grid items-center gap-x-8 pt-8 lg:grid-cols-[1fr_1.15fr] lg:pt-2">
            <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="lg:pb-16">
              <h2 className="max-w-md text-3xl font-semibold leading-tight md:text-4xl"><T>{t.title}</T></h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/70"><T>{t.copy}</T></p>
              <Link href={t.href} className="mt-5 inline-flex h-10 items-center rounded-full border border-ink px-5 text-sm font-medium transition hover:bg-forest hover:text-cream"><T>{t.cta}</T> <T>&gt;</T></Link>
            </motion.div>
            <Scene name={t.key} className="mx-auto max-w-[590px] lg:-mt-8" />
          </div>
          <div className="no-scrollbar relative -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 pt-4 max-lg:[&>*]:w-[150px] max-lg:[&>*]:shrink-0 lg:mx-0 lg:-mt-12 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0 lg:pb-0 lg:pt-0">
            {t.items.map((p, i) => <MiniCard key={p.id} p={p} i={i} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Small card: a band on top, the product, its name, and the price in a band below. */
function MiniCard({ p, i }: { p: Card; i: number }) {
  const off = discount(p.price, p.comparePrice);
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06, duration: 0.5 }}>
      <Link href={`/product/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl bg-paper/90 text-center shadow-soft transition hover:shadow-lift">
        <span className="bg-forest py-1 text-[11.5px] font-medium text-cream"><T>{off > 0 ? `${off}% off` : p.isNew ? 'New' : p.brand ?? p.categoryName}</T></span>
        <span className="grid aspect-square place-items-center p-3">
          {p.images[0] ? <img src={p.images[0]} alt="" loading="lazy" className="size-full object-contain" /> : <ProductArt icon={p.categoryIcon} name={p.name} hex={p.colors[0]?.hex} className="size-[88%] transition-transform duration-500 group-hover:scale-105" />}
        </span>
        <span className="line-clamp-2 min-h-[2.7em] flex-1 px-2 text-[12.5px] leading-snug"><T>{p.name}</T></span>
        <span className="mt-2 bg-forest py-1 text-[12.5px] font-bold text-cream"><T>{priceText(p.price)}</T></span>
      </Link>
    </motion.div>
  );
}
