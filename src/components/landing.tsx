'use client';
import { T, useT } from '@/components/lang';
/* Animated building blocks for the landing page. Inner pages use the lighter <Reveal>. */
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, MotionConfig, useMotionTemplate, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { ArrowRight, Wrench } from 'lucide-react';
import { HeroScene } from './hero-scene';
import { LineIcon } from './line-icon';
import { cn } from '@/lib/utils';

/** The home page always animates, also when the visitor's system asks for less motion (the shop owner's choice).
    globals.css looks for `.home-motion`; it must stay a real box, Next.js measures it to scroll to the top. Inner pages still follow the system setting. */
export function HomeMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="never"><div className="home-motion">{children}</div></MotionConfig>;
}

/* ---------- deterministic helpers (same output on server and client) ---------- */
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pine(x: number, base: number, h: number) {
  const w = h * 0.42;
  const t = (f: number) => base - h * f;
  return `M${x},${t(1)} L${x + w * 0.42},${t(0.66)} L${x + w * 0.22},${t(0.66)} L${x + w * 0.62},${t(0.36)} L${x + w * 0.3},${t(0.36)} L${x + w * 0.82},${t(0.08)} L${x + w * 0.1},${t(0.08)} L${x + w * 0.1},${base} L${x - w * 0.1},${base} L${x - w * 0.1},${t(0.08)} L${x - w * 0.82},${t(0.08)} L${x - w * 0.3},${t(0.36)} L${x - w * 0.62},${t(0.36)} L${x - w * 0.22},${t(0.66)} L${x - w * 0.42},${t(0.66)} Z`;
}
function treeRow(seed: number, count: number, base: number, min: number, max: number) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) d += pine((i / (count - 1)) * 1700 - 50 + (r() - 0.5) * 60, base + r() * 12, min + r() * (max - min));
  return d + ` M-100,${base} H1800 V700 H-100 Z`;
}
/* The two promises of the shop, taking turns in the hero. `mark` is the underlined amber part. */
const HEADLINES = [
  { lines: ['Best accessories', 'in'], mark: 'budget', size: '' },
  { lines: ['Find reliable', 'multi-device repair', 'in'], mark: 'one place', size: 'text-[.82em]' },
];
function HeroHeadline() {
  const tr = useT();
  const lines = HEADLINES.map((x) => ({ ...x, lines: x.lines.map(tr).filter((l) => l.trim()), mark: tr(x.mark) }));
  const [at, setAt] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setAt((n) => (n + 1) % HEADLINES.length), 5000);
    return () => clearInterval(id);
  }, []);
  const h = lines[at];
  const words = h.lines.map((l) => l.split(' '));
  const before = (line: number) => words.slice(0, line).reduce((n, w) => n + w.length, 0);
  const word = (n: number) => ({
    initial: { opacity: 0, y: 40, filter: 'blur(12px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: 0.1 + n * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
    exit: { opacity: 0, y: -28, filter: 'blur(10px)', transition: { delay: n * 0.03, duration: 0.3 } },
  });
  const last = before(words.length);
  return (
    <h1 className="grid text-[34px] font-semibold leading-[1.12] text-ink/85 sm:text-[42px] lg:text-[46px]">
      <span className="sr-only">{lines.map((x) => `${x.lines.join(' ')} ${x.mark}.`).join(' ')}</span>
      {/* invisible copies of both keep the space fixed, so nothing below jumps when they swap */}
      {lines.map((x) => (
        <span key={x.mark} className="invisible col-start-1 row-start-1" aria-hidden="true">
          <span className={cn('block', x.size)}>{x.lines.map((l, i) => <span key={l}>{l}{i < x.lines.length - 1 ? <br /> : ' '}</span>)}{x.mark}</span>
        </span>
      ))}
      <span className="col-start-1 row-start-1" aria-hidden="true">
        <AnimatePresence mode="wait">
          <motion.span key={at} className={cn('block', h.size)} initial="initial" animate="animate" exit="exit">
            {words.map((line, l) => (
              <span key={l}>
                {line.map((w, i) => <span key={w}><motion.span className="inline-block" variants={word(before(l) + i)}>{w}</motion.span>{' '}</span>)}
                {l < words.length - 1 && <br />}
              </span>
            ))}
            <motion.span className="relative inline-block whitespace-nowrap text-forest" variants={word(last)}>
              {h.mark}
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-[.22em] w-full overflow-visible">
                <motion.path d="M4 14c60-10 160-12 292-4" fill="none" stroke="#e8692a" strokeWidth="6" strokeLinecap="round"
                  variants={{ initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1, transition: { delay: 0.7, duration: 0.9, ease: 'easeInOut' } } }} />
              </svg>
            </motion.span>
          </motion.span>
        </AnimatePresence>
      </span>
    </h1>
  );
}

const TREES = treeRow(19, 22, 560, 90, 190);

/** Types a line, waits, wipes it and goes on to the next. */
const TYPED = ['Chargers, cables and power banks', 'Headphones, earbuds and speakers', 'Mobile, laptop and desktop repair', 'Drones, robots and science projects'];
function Typed() {
  const tr = useT();
  const [s, setS] = useState({ line: 0, n: 0, back: false });
  const full = tr(TYPED[s.line]);
  useEffect(() => {
    const done = !s.back && s.n === full.length;
    const id = setTimeout(() => setS((x) => {
      if (done) return { ...x, back: true };
      if (x.back && x.n === 0) return { line: (x.line + 1) % TYPED.length, n: 0, back: false };
      return { ...x, n: x.n + (x.back ? -1 : 1) };
    }), done ? 1800 : s.back ? 18 : 48);
    return () => clearTimeout(id);
  }, [s, full]);
  return (
    <p className="mt-4 flex h-9 w-full max-w-[440px] items-center bg-forest px-3 text-[14px] font-medium text-cream sm:text-base">
      <span className="sr-only">{TYPED.map(tr).join('. ')}</span>
      <span aria-hidden="true">{full.slice(0, s.n)}<span className="ml-0.5 inline-block h-4 w-[7px] translate-y-0.5 animate-pulse bg-amber" /></span>
    </p>
  );
}

/* ============================================================
   HERO — a short light banner: words on the left, the unboxing scene on the right
   ============================================================ */
export function ForestHero() {
  return (
    <section className="hero-band relative isolate overflow-hidden">
      <svg viewBox="0 0 1600 640" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute inset-0 -z-10 size-full text-forest opacity-[.07]" aria-hidden="true"><path d={TREES} fill="currentColor" /></svg>
      <div className="mx-auto grid max-w-7xl items-center gap-x-8 gap-y-6 px-4 pb-6 pt-9 lg:min-h-[500px] lg:grid-cols-[1fr_1.1fr] lg:px-6 lg:py-6">
        <div>
          <HeroHeadline />
          <Typed />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">
            <T>Mobile accessories and trendy gadgets, honest repairs for mobile, laptop and desktop with home pickup, and a workshop where students build drones, robots and science projects.</T>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/accessories" className="btn btn-ember shine"><T>Shop accessories</T> <ArrowRight className="size-4" /></Link>
            <Link href="/servicing" className="btn btn-outline text-forest"><Wrench className="size-4" /> <T>Book a repair</T></Link>
          </div>
        </div>
        <HeroScene />
      </div>
    </section>
  );
}

/* ============================================================
   HOME PICKUP JOURNEY — van drives along the road as you scroll
   ============================================================ */
const ROAD = 'M40 260 C 220 260 220 80 420 80 S 640 250 820 250 S 1040 70 1160 90';
export function PickupJourney({ steps }: { steps: { title: string; text: string; icon: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });
  const vx = useMotionValue(40);
  const vy = useMotionValue(260);
  const vr = useMotionValue(0);
  const [lit, setLit] = useState(0);
  useMotionValueEvent(p, 'change', (v) => {
    const el = path.current;
    if (!el) return;
    const len = el.getTotalLength();
    const pt = el.getPointAtLength(len * v);
    const ahead = el.getPointAtLength(Math.min(len, len * v + 2));
    vx.set(pt.x); vy.set(pt.y); vr.set((Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI);
    const n = Math.min(steps.length, Math.floor(v * steps.length + 0.25));
    if (n !== lit) setLit(n);
  });
  const transform = useMotionTemplate`translate(${vx}px, ${vy}px) rotate(${vr}deg)`;
  return (
    <div ref={ref} className="relative">
      <svg viewBox="0 0 1200 340" className="hidden w-full md:block" aria-hidden="true">
        <path d={ROAD} fill="none" stroke="#dfe7db" strokeWidth="26" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="#c8955f" strokeWidth="2" strokeDasharray="14 14" />
        <motion.path ref={path} d={ROAD} fill="none" stroke="#e8692a" strokeWidth="6" strokeLinecap="round" style={{ pathLength: p }} />
        <motion.g style={{ transform }}>
          <g transform="translate(-26,-22)">
            <rect x="0" y="6" width="34" height="24" rx="4" fill="#1f4d2b" />
            <path d="M34 12h10l8 9v9H34z" fill="#12301b" />
            <circle cx="11" cy="32" r="6" fill="#2b1a10" /><circle cx="42" cy="32" r="6" fill="#2b1a10" />
            <path d="M8 16h14" stroke="#f2a13a" strokeWidth="3" strokeLinecap="round" />
          </g>
        </motion.g>
      </svg>
      <ol className="grid grid-cols-2 gap-3 md:-mt-10 md:gap-4 md:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className={cn('card relative p-5 transition duration-500', i < lit ? 'ring-2 ring-ember md:-translate-y-2' : 'opacity-80')}>
            <span className={cn('grid size-12 place-items-center rounded-2xl transition-colors duration-500', i < lit ? 'bg-ember text-white' : 'bg-sand text-forest')}>
              <LineIcon name={s.icon} className="size-7" />
            </span>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[.18em] text-muted"><T>Step</T> {i + 1}</p>
            <p className="font-display text-lg font-bold text-forest"><T>{s.title}</T></p>
            <p className="mt-1 text-sm text-bark/75"><T>{s.text}</T></p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ============================================================
   COUNTDOWN (flip digits)
   ============================================================ */
export function Countdown({ to, light }: { to: string; light?: boolean }) {
  const tr = useT();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  const left = Math.max(0, new Date(to).getTime() - (now ?? new Date(to).getTime()));
  const parts: [number, string][] = [
    [Math.floor(left / 86_400_000), 'Days'], [Math.floor(left / 3_600_000) % 24, 'Hrs'],
    [Math.floor(left / 60_000) % 60, 'Mins'], [Math.floor(left / 1000) % 60, 'Secs'],
  ];
  return (
    <div className="flex items-end gap-2" role="timer" aria-label={tr("Time left in the offer")}>
      {parts.map(([v, l]) => (
        <div key={l} className="text-center">
          <div className="flex gap-0.5">
            {String(now === null ? 0 : v).padStart(2, '0').split('').map((d, i) => (
              <span key={i} className="relative grid h-9 w-7 place-items-center overflow-hidden rounded-md bg-ember font-bold text-white shadow">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={d} initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.3 }}>{d}</motion.span>
                </AnimatePresence>
              </span>
            ))}
          </div>
          <span className={cn('mt-1 block text-[10px] font-semibold uppercase', light ? 'text-cream/70' : 'text-muted')}><T>{l}</T></span>
        </div>
      ))}
    </div>
  );
}

