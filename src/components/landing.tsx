'use client';
/* Animated building blocks for the landing page only. Inner pages use the lighter <Reveal>. */
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence, animate, motion, MotionConfig, useInView, useMotionTemplate, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue,
} from 'motion/react';
import { ArrowRight, ChevronDown, Wrench } from 'lucide-react';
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
const LAYERS = [
  { d: treeRow(7, 26, 470, 120, 210), fill: '#2a5a36', depth: 0.25, opacity: 0.55 },
  { d: treeRow(19, 18, 520, 170, 290), fill: '#1b4426', depth: 0.5, opacity: 0.85 },
  { d: treeRow(42, 12, 585, 230, 380), fill: '#0d2414', depth: 0.9, opacity: 1 },
];
const FIREFLIES = (() => {
  const r = rng(2026);
  return Array.from({ length: 34 }, (_, i) => ({
    id: i, left: r() * 100, top: 18 + r() * 70, size: 2 + r() * 4, dur: 5 + r() * 7, delay: r() * 6, dx: (r() - 0.5) * 80, dy: (r() - 0.5) * 60,
  }));
})();

/* The two promises of the shop, taking turns in the hero. `mark` is the underlined amber part. */
const HEADLINES = [
  { lines: ['Best accessories', 'in'], mark: 'budget', size: '' },
  { lines: ['Find reliable', 'multi-device repair', 'in'], mark: 'one place', size: 'text-[.74em] leading-[1.08]' },
];
function HeroHeadline() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setAt((n) => (n + 1) % HEADLINES.length), 5000);
    return () => clearInterval(id);
  }, []);
  const h = HEADLINES[at];
  const words = h.lines.map((l) => l.split(' '));
  const before = (line: number) => words.slice(0, line).reduce((n, w) => n + w.length, 0);
  const word = (n: number) => ({
    initial: { opacity: 0, y: 40, filter: 'blur(12px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: 0.1 + n * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
    exit: { opacity: 0, y: -28, filter: 'blur(10px)', transition: { delay: n * 0.03, duration: 0.3 } },
  });
  const last = before(words.length);
  return (
    <h1 className="grid text-[40px] font-bold leading-[1.04] sm:text-5xl lg:text-[62px]">
      <span className="sr-only">{HEADLINES.map((x) => `${x.lines.join(' ')} ${x.mark}.`).join(' ')}</span>
      {/* invisible copies of both keep the space fixed, so nothing below jumps when they swap */}
      {HEADLINES.map((x) => (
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
            <motion.span className="relative inline-block whitespace-nowrap text-amber" variants={word(last)}>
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

/* ============================================================
   HERO — night forest with parallax layers, fireflies and an orbit of devices
   ============================================================ */
export function ForestHero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  // starts once the bottom of the hero is on screen: on phones the hero is taller than the screen
  const { scrollYProgress: leaving } = useScroll({ target: ref, offset: ['end end', 'end start'] });
  const contentY = useTransform(leaving, [0, 1], ['0%', '25%']);
  const contentO = useTransform(leaving, [0.1, 0.8], [1, 0]);
  const moonY = useTransform(scrollYProgress, [0, 1], [0, 220]);

  return (
    <section
      ref={ref}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      className="relative isolate flex min-h-[calc(100svh-84px)] flex-col overflow-hidden bg-gradient-to-b from-[#0b1d10] via-forest-deep to-[#1c3a23] text-cream"
    >
      {/* moon glow */}
      <motion.div style={{ y: moonY }} className="pointer-events-none absolute right-[12%] top-[8%] size-[340px] rounded-full bg-[radial-gradient(circle,rgb(242_161_58/.55),rgb(232_105_42/.15)_45%,transparent_70%)] blur-sm" />
      <motion.div style={{ y: moonY }} className="pointer-events-none absolute right-[14%] top-[46%] size-20 lg:right-[33%] lg:top-[13%] lg:size-28 rounded-full bg-gradient-to-br from-[#ffe3b0] to-amber shadow-[0_0_80px_30px_rgb(242_161_58/.35)]" />
      {/* stars */}
      <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(1px_1px_at_20%_15%,#fff,transparent),radial-gradient(1px_1px_at_70%_8%,#fff,transparent),radial-gradient(1.5px_1.5px_at_45%_25%,#ffe3b0,transparent),radial-gradient(1px_1px_at_85%_30%,#fff,transparent),radial-gradient(1px_1px_at_10%_35%,#fff,transparent),radial-gradient(1px_1px_at_58%_12%,#fff,transparent)]" />

      {/* parallax tree layers */}
      {LAYERS.map((l, i) => <TreeLayer key={i} layer={l} mx={mx} my={my} progress={scrollYProgress} />)}

      {/* fireflies */}
      {FIREFLIES.map((f) => (
        <motion.span
          key={f.id}
          className="pointer-events-none absolute rounded-full bg-amber shadow-[0_0_12px_4px_rgb(242_161_58/.7)]"
          style={{ left: `${f.left}%`, top: `${f.top}%`, width: f.size, height: f.size }}
          animate={{ x: [0, f.dx, 0], y: [0, f.dy, 0], opacity: [0, 1, 0.2, 1, 0] }}
          transition={{ duration: f.dur, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <motion.div style={{ y: contentY, opacity: contentO }} className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-4 pb-8 pt-10 lg:grid-cols-[1.1fr_1fr] lg:px-6">
        <div>
          <HeroHeadline />
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="mt-5 max-w-md text-[15px] leading-relaxed text-cream/75">
            Mobile accessories and trendy gadgets, honest repairs for mobile, laptop and desktop — with home pickup — and a workshop where students build drones, robots and science projects.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 }} className="mt-9 flex flex-wrap gap-3">
            <Link href="/accessories" className="btn btn-ember shine">Shop accessories <ArrowRight className="size-4" /></Link>
            <Link href="/servicing" className="btn border border-cream/30 bg-cream/5 text-cream backdrop-blur hover:bg-cream hover:text-forest"><Wrench className="size-4" /> Book a repair</Link>
          </motion.div>
        </div>

        <HeroScene />
      </motion.div>

      <motion.a href="#paths" aria-label="Scroll down" style={{ opacity: contentO }} className="relative z-10 mx-auto mb-24 flex flex-col items-center gap-1 text-[11px] uppercase tracking-[.3em] text-cream/60">
        Explore
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}><ChevronDown className="size-5" /></motion.span>
      </motion.a>

      {/* wave into the cream page */}
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 z-10 h-16 w-full text-cream" aria-hidden="true">
        <path d="M0 50 C 240 10 420 90 720 50 S 1200 10 1440 50 V90 H0Z" fill="currentColor" />
      </svg>
    </section>
  );
}

function TreeLayer({ layer, mx, my, progress }: { layer: (typeof LAYERS)[number]; mx: MotionValue<number>; my: MotionValue<number>; progress: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * -40 * layer.depth);
  const scrollY = useTransform(progress, [0, 1], [0, 160 * (1 - layer.depth)]);
  const y2 = useTransform(my, (v) => v * -12 * layer.depth);
  const y = useTransform(() => scrollY.get() + y2.get());
  return (
    <motion.svg style={{ x, y, opacity: layer.opacity }} viewBox="0 0 1600 640" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute inset-x-[-4%] bottom-0 h-[78%] w-[108%]" aria-hidden="true">
      <path d={layer.d} fill={layer.fill} />
    </motion.svg>
  );
}

/* ============================================================
   MARQUEE — two rows sliding in opposite directions
   ============================================================ */
export function Marquee({ rows }: { rows: { label: string; icon: string; href: string }[][] }) {
  return (
    <section aria-label="Categories" className="relative -mt-2 space-y-3 overflow-hidden py-10 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      {rows.map((row, r) => (
        <div key={r} className={cn('flex w-max gap-3', r % 2 ? 'animate-[marquee_46s_linear_infinite_reverse]' : 'animate-marquee')}>
          {[...row, ...row].map((x, i) => (
            <Link key={i} href={x.href} tabIndex={i >= row.length ? -1 : 0} aria-hidden={i >= row.length}
              className="flex items-center gap-2.5 rounded-full border border-bark/10 bg-paper px-5 py-3 text-sm font-semibold text-forest shadow-soft transition hover:-translate-y-0.5 hover:bg-forest hover:text-cream">
              <LineIcon name={x.icon} className="size-6" />{x.label}
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}

/* ============================================================
   PATH CARDS — tilt + cursor spotlight
   ============================================================ */
export function TiltCard({ children, className, href }: { children: React.ReactNode; className?: string; href: string }) {
  const rx = useSpring(0, { stiffness: 150, damping: 15 });
  const ry = useSpring(0, { stiffness: 150, damping: 15 });
  const sx = useMotionValue(50);
  const sy = useMotionValue(50);
  const bg = useMotionTemplate`radial-gradient(420px circle at ${sx}% ${sy}%, rgb(242 161 58 / .22), transparent 60%)`;
  return (
    <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} className="h-full"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * 12); rx.set((0.5 - py) * 10); sx.set(px * 100); sy.set(py * 100);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      <Link href={href} className={cn('group relative block h-full overflow-hidden', className)}>
        <motion.span className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: bg }} />
        <span className="relative z-10 block h-full">{children}</span>
      </Link>
    </motion.div>
  );
}

/* ============================================================
   COUNTERS
   ============================================================ */
export function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const c = animate(0, to, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => { el.textContent = Math.round(v).toLocaleString('en-IN') + suffix; } });
    return () => c.stop();
  }, [inView, to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

/* ============================================================
   PINNED HORIZONTAL SCROLL — category showcase
   ============================================================ */
export function HorizontalShowcase({ items }: { items: { label: string; icon: string; href: string; count: number; tint: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  useEffect(() => {
    const measure = () => { if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 48)); };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, []);
  return (
    <section ref={ref} className="relative bg-forest-deep text-cream" style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-[.07] [background:repeating-radial-gradient(circle_at_80%_20%,transparent_0_22px,#c8955f_22px_24px)]" />
        <div className="relative mx-auto w-full max-w-7xl px-4 lg:px-6">
          <p className="eyebrow !text-amber">Shop by category</p>
          <h2 className="mt-2 max-w-xl text-4xl font-bold md:text-6xl">Every gadget,<br />one forest.</h2>
          <div className="mt-6 h-1 w-56 overflow-hidden rounded-full bg-cream/10"><motion.div className="h-full rounded-full bg-ember" style={{ width: bar }} /></div>
        </div>
        <motion.div ref={track} style={{ x }} className="mt-8 flex w-max gap-4 pl-4 lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          {items.map((c, i) => (
            <Link key={c.href} href={c.href} className="group relative flex h-[240px] w-[190px] shrink-0 flex-col justify-between overflow-hidden rounded-3xl p-5 ring-1 ring-cream/10 transition hover:-translate-y-2 md:h-[280px] md:w-[225px]"
              style={{ background: `linear-gradient(160deg, ${c.tint}, #0d2414)` }}>
              <span className="text-sm font-semibold text-cream/50">{String(i + 1).padStart(2, '0')}</span>
              <span className="rings absolute -right-16 -top-16 size-56 opacity-30 transition-transform duration-700 group-hover:rotate-90 group-hover:scale-110" />
              <LineIcon name={c.icon} className="size-20 text-amber transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 md:size-24" strokeWidth={1.3} />
              <span>
                <b className="block font-display text-xl">{c.label}</b>
                <span className="mt-1 flex items-center gap-1 text-sm text-cream/70">{c.count} products <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
              </span>
            </Link>
          ))}
          <Link href="/accessories" className="grid h-[240px] w-[190px] shrink-0 place-items-center rounded-[2rem] border-2 border-dashed border-cream/25 text-center md:h-[280px] md:w-[225px]">
            <span><span className="mx-auto grid size-16 place-items-center rounded-full bg-ember"><ArrowRight className="size-7" /></span><b className="mt-4 block font-display text-2xl">See everything</b></span>
          </Link>
        </motion.div>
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
        <path d={ROAD} fill="none" stroke="#ece2cf" strokeWidth="26" strokeLinecap="round" />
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
      <ol className="grid gap-4 md:-mt-10 md:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className={cn('card relative p-5 transition duration-500', i < lit ? 'ring-2 ring-ember md:-translate-y-2' : 'opacity-80')}>
            <span className={cn('grid size-12 place-items-center rounded-2xl transition-colors duration-500', i < lit ? 'bg-ember text-white' : 'bg-sand text-forest')}>
              <LineIcon name={s.icon} className="size-7" />
            </span>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[.18em] text-muted">Step {i + 1}</p>
            <p className="font-display text-lg font-bold text-forest">{s.title}</p>
            <p className="mt-1 text-sm text-bark/75">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ============================================================
   DRAW-ON-SCROLL line art (drone for the student section)
   ============================================================ */
export function DrawIcon({ name, className }: { name: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <div ref={ref} className={cn('draw', inView && 'draw-in', className)}>
      <LineIcon name={name} className="size-full" strokeWidth={1.1} />
    </div>
  );
}

/* ============================================================
   COUNTDOWN (flip digits)
   ============================================================ */
export function Countdown({ to, light }: { to: string; light?: boolean }) {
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
    [Math.floor(left / 60_000) % 60, 'Min'], [Math.floor(left / 1000) % 60, 'Sec'],
  ];
  return (
    <div className="flex items-end gap-2" role="timer" aria-label="Time left in the offer">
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
          <span className={cn('mt-1 block text-[10px] font-semibold uppercase', light ? 'text-cream/70' : 'text-muted')}>{l}</span>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   FINAL CTA — falling leaves
   ============================================================ */
const LEAVES = (() => {
  const r = rng(99);
  return Array.from({ length: 14 }, (_, i) => ({ id: i, left: r() * 100, dur: 9 + r() * 8, delay: r() * 8, size: 14 + r() * 16, drift: (r() - 0.5) * 160 }));
})();
export function FallingLeaves() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {LEAVES.map((l) => (
        <motion.span key={l.id} className="absolute -top-10 block text-amber/70" style={{ left: `${l.left}%`, width: l.size, height: l.size }}
          animate={{ y: ['0vh', '120vh'], x: [0, l.drift, -l.drift / 2], rotate: [0, 220, 400] }}
          transition={{ duration: l.dur, delay: l.delay, repeat: Infinity, ease: 'linear' }}>
          <LineIcon name="leaf" className="size-full" strokeWidth={3} />
        </motion.span>
      ))}
    </div>
  );
}
