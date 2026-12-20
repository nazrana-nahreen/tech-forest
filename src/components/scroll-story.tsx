'use client';
/* Scroll scenes for the home page: every device has its own entrance (torn paper, sound waves, a filling battery,
   a shutter, a clock hand), then zooms out and comes to life. Everything up to the final loops is driven by the scroll position. */
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, MotionConfig, useInView, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Adapter, ChargeScreen, Earbuds, ExplodedPhone, Headphones, Phone, PlayerScreen, PowerBank, Speaker, Watch, type Tone } from './devices';

const EASE = [0.22, 1, 0.36, 1] as const;

/** `open` runs 0→1 with the scroll once the picture is joined; `still` switches the endless loops off. */
type Scene = { still: boolean; open: MotionValue<number> };

/* ---------- pieces ---------- */
function Piece({ still, className, rotate = 0, float = 10, duration = 5, children }: { still: boolean; className: string; rotate?: number; float?: number; duration?: number; children: ReactNode }) {
  return (
    <div className={cn('absolute', className)} style={{ rotate: `${rotate}deg` }}>
      <motion.div animate={still ? { y: 0 } : { y: [0, -float, 0] }} transition={still ? { duration: 0 } : { duration, repeat: Infinity, ease: 'easeInOut' }}>{children}</motion.div>
    </div>
  );
}

/** Tree rings spreading outwards behind every device. */
function Rings({ still, className }: { still: boolean; className: string }) {
  if (still) return null;
  return (
    <svg viewBox="0 0 400 400" className={cn('absolute inset-0 size-full overflow-visible', className)} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <motion.circle key={i} cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeWidth="2"
          initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 1.15], opacity: [0, 0.55, 0] }} transition={{ duration: 6, delay: i * 1.5, repeat: Infinity, ease: 'linear' }} />
      ))}
    </svg>
  );
}

const TONES: Tone[] = [
  { name: 'Forest', light: '#6fa47b', base: '#2a5a36', dark: '#12301b' },
  { name: 'Ember', light: '#ffb184', base: '#e8692a', dark: '#97390d' },
  { name: 'Sky', light: '#b9d3e6', base: '#5d8fb3', dark: '#28506d' },
  { name: 'Walnut', light: '#c99b73', base: '#7a4a2a', dark: '#3b2110' },
  { name: 'Cream', light: '#ffffff', base: '#e2d6c0', dark: '#a39479' },
];
function AudioScene({ still }: Scene) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setT((x) => (x + 1) % TONES.length), 1600);
    return () => clearInterval(id);
  }, [still]);
  return (
    <>
      <Rings still={still} className="text-forest" />
      <Piece still={still} className="left-[13%] top-[5%] w-[74%]" rotate={-6} float={14}><Headphones tone={TONES[t]} still={still} /></Piece>
      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1">
        {TONES.map((c, i) => (
          <button key={c.name} onClick={() => setT(i)} aria-label={`Show ${c.name}`} aria-pressed={i === t} className="grid size-10 place-items-center">
            <span className={cn('block size-5 rounded-full ring-offset-2 ring-offset-sand transition-all duration-500', i === t ? 'scale-125 ring-2 ring-forest' : 'ring-1 ring-bark/30')} style={{ background: c.base }} />
          </button>
        ))}
      </div>
    </>
  );
}
function BudsScene({ still, open }: Scene) {
  return (
    <>
      <Rings still={still} className="text-bark-deep" />
      <Piece still={still} className="left-[8%] top-[2%] w-[42%]" rotate={-9}><Phone still={still}><PlayerScreen still={still} /></Phone></Piece>
      <Piece still={still} className="left-[40%] top-[36%] w-[56%]" rotate={5} float={16} duration={6}><Earbuds still={still} open={open} /></Piece>
    </>
  );
}
const CABLE = 'M106 366C106 500 190 548 256 540S303 524 303 462';
function PowerScene({ still, open }: Scene) {
  const drawn = useTransform(open, [0, 0.6], [0, 1]);
  const seen = useTransform(open, [0, 0.02], [0, 1]);
  const current = useTransform(open, [0.6, 0.75], [0, 1]);
  return (
    <>
      <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgb(242_161_58/.34),transparent_68%)]" />
      <Rings still={still} className="text-amber" />
      {/* the cable draws itself from the adapter to the phone, then current runs along it */}
      <svg viewBox="0 0 560 560" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <motion.path d={CABLE} fill="none" stroke="#f7f2e8" strokeWidth="9" strokeLinecap="round" style={{ pathLength: drawn, opacity: seen }} />
        {!still && (
          <motion.path d={CABLE} fill="none" stroke="#e8692a" strokeWidth="4" strokeLinecap="round" strokeDasharray="14 26" style={{ opacity: current }}
            initial={{ strokeDashoffset: 0 }} animate={{ strokeDashoffset: -400 }} transition={{ duration: 5, repeat: Infinity, ease: 'linear' }} />
        )}
      </svg>
      <Piece still className="left-[34%] top-0 w-[40%]"><Phone still={still} frame="#4a3a2a"><ChargeScreen still={still} open={open} /></Phone></Piece>
      <Piece still className="left-[3%] top-[34%] w-[31%]"><Adapter /></Piece>
      <Piece still={still} className="left-[73%] top-[40%] w-[27%]" rotate={9}><PowerBank still={still} /></Piece>
    </>
  );
}
function GadgetScene({ still, open }: Scene) {
  return (
    <>
      <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgb(232_105_42/.4),transparent_68%)]" />
      <Rings still={still} className="text-amber" />
      <Piece still={still} className="left-[46%] top-[24%] w-[46%]" float={6}><Speaker still={still} /></Piece>
      <Piece still={still} className="left-[8%] top-[2%] w-[47%]" rotate={-12} float={14} duration={6}><Watch still={still} open={open} /></Piece>
    </>
  );
}
function RepairScene({ still, open }: Scene) {
  return <><Rings still={still} className="text-forest" /><ExplodedPhone open={open} /></>;
}

/* ---------- copy ---------- */
type Story = { bg: string; text: string; body: string; btn: string; lines: string[]; copy: string; cta: string; href: string; Scene: (s: Scene) => ReactNode };
const STORIES = {
  headphones: {
    bg: 'bg-sand', text: 'text-forest-deep', body: 'text-bark-deep/80', btn: 'btn-forest', lines: ['Your music,', 'your colour'],
    copy: 'Wireless headphones and speakers for travel, study and everything in between.', cta: 'Shop headphones', href: '/accessories?category=headphones', Scene: AudioScene,
  },
  earbuds: {
    bg: 'bg-amber', text: 'text-bark-deep', body: 'text-bark-deep/85', btn: 'bg-bark-deep text-cream hover:bg-bark', lines: ['Small buds,', 'big sound'],
    copy: 'Pocket-size earbuds that go from the case straight to your playlist.', cta: 'Shop earbuds', href: '/accessories?category=earbuds', Scene: BudsScene,
  },
  charging: {
    bg: 'bg-forest-deep', text: 'text-cream', body: 'text-cream/80', btn: 'btn-ember', lines: ['Never run', 'on empty'],
    copy: 'Chargers, cables and power banks to keep your phone going all day.', cta: 'Shop chargers', href: '/accessories?category=chargers', Scene: PowerScene,
  },
  gadgets: {
    bg: 'bg-bark-deep', text: 'text-cream', body: 'text-cream/80', btn: 'btn-ember', lines: ['Wear it.', 'Turn it up.'],
    copy: 'Smart watches, speakers and the trendy gadgets everyone asks about.', cta: 'See all gadgets', href: '/accessories', Scene: GadgetScene,
  },
  repair: {
    bg: 'bg-wood-light', text: 'text-forest-deep', body: 'text-bark-deep/85', btn: 'btn-forest', lines: ['We open it.', 'We fix it.'],
    copy: 'Screen, battery or board. Bring it in, or we pick it up from your home and deliver it back.', cta: 'Book a repair', href: '/servicing?pickup=1', Scene: RepairScene,
  },
} satisfies Record<string, Story>;

type Move = { scale: MotionValue<number>; rotate: MotionValue<number>; y: MotionValue<string> };
/** The full picture. Every strip holds a copy of it, so all copies must lay out identically. */
function Stage({ story, still, open, move, shown }: { story: Story; still: boolean; open: MotionValue<number>; move: Move; shown: boolean }) {
  const show = (delay: number) => ({ initial: false, animate: shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }, transition: shown ? { delay, duration: 0.5 } : { duration: 0 } });
  return (
    <div className={cn('size-full overflow-hidden', story.bg, story.text)}>
      <div className="mx-auto grid h-full max-w-7xl content-center items-center gap-6 px-4 pb-6 pt-20 lg:grid-cols-[1fr_1.1fr] lg:gap-10 lg:pl-6 lg:pr-28 lg:pt-24 2xl:pr-6">
        <motion.div style={move} className="relative mx-auto aspect-square w-full max-w-[min(330px,44svh)] sm:max-w-[min(440px,46svh)] lg:order-2 lg:max-w-[min(470px,calc(100svh-260px))]">
          <story.Scene still={still} open={open} />
        </motion.div>
        <div className="relative">
          <h2 className="text-[36px] font-bold leading-[1.06] sm:text-5xl lg:text-[56px]">
            {story.lines.map((l, n) => (
              <span key={l} className="-mb-[.16em] block overflow-hidden pb-[.16em]">
                <motion.span className="block" initial={false} animate={{ y: shown ? '0%' : '115%' }} transition={shown ? { delay: n * 0.1, duration: 0.7, ease: EASE } : { duration: 0 }}>{l}</motion.span>
              </span>
            ))}
          </h2>
          <motion.p className={cn('mt-5 max-w-md pr-16 text-[15px] leading-relaxed lg:pr-0', story.body)} {...show(0.25)}>{story.copy}</motion.p>
          <motion.div className="mt-7" {...show(0.4)}>
            <Link href={story.href} className={cn('btn', story.btn)}>{story.cta} <ArrowRight className="size-4" /></Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ---------- torn strips (headphones) ---------- */
const N = 7;
const PAD = 18; // px of room above and below each strip for its torn edge
const TEETH = 28;
/** Torn line k is shared by strip k-1 (bottom) and strip k (top), so the strips fit together exactly. */
const TEARS = Array.from({ length: N + 1 }, (_, k) => Array.from({ length: TEETH + 1 }, (_, j) => {
  if (k === 0 || k === N) return 0;
  const n = Math.sin(k * 127.1 + j * 311.7) * 43758.5453;
  return Math.round(((n - Math.floor(n)) * 2 - 1) * 11);
}));
function tornClip(k: number, rim: number) {
  const x = (j: number) => `${((j / TEETH) * 100).toFixed(2)}%`;
  const top = TEARS[k].map((v, j) => `${x(j)} ${PAD + v - rim}px`);
  const bottom = TEARS[k + 1].map((v, j) => `${x(j)} calc(100% - ${PAD - v - rim}px)`).reverse();
  return `polygon(${[...top, ...bottom].join(',')})`;
}
const CLIPS = Array.from({ length: N }, (_, k) => ({ paper: tornClip(k, 4), art: tornClip(k, 0) }));
const ORDER = [3, 0, 5, 1, 6, 2, 4]; // arrival order, so the picture fills in unevenly
const JOINED = 0.64;

function Strip({ k, p, children }: { k: number; p: MotionValue<number>; children: ReactNode }) {
  const from = 0.1 + ORDER[k] * 0.036;
  const side = k % 2 ? 1 : -1;
  const ease = (t: number) => 1 - (1 - t) ** 3;
  const x = useTransform(p, [from, from + 0.3], [`${side * 112}%`, '0%'], { ease });
  const rotate = useTransform(p, [from, from + 0.3], [side * 7, 0], { ease });
  const rim = useTransform(p, [0.56, JOINED], [1, 0]);
  return (
    <motion.div className="absolute inset-x-0 will-change-transform" style={{ x, rotate, top: `calc(${(k / N) * 100}% - ${PAD}px)`, height: `calc(${100 / N}% + ${PAD * 2}px)` }}>
      <motion.div className="absolute inset-0 bg-white" style={{ clipPath: CLIPS[k].paper, opacity: rim }} />
      <div className="absolute inset-0" style={{ clipPath: CLIPS[k].art }}>
        <div className="absolute inset-x-0 h-svh" style={{ top: `calc(${(-k / N) * 100}svh + ${PAD}px)` }}>{children}</div>
      </div>
    </motion.div>
  );
}

/* ---------- entrances: each device gets its own ---------- */
type Intro = { p: MotionValue<number>; open: MotionValue<number>; move: Move; joined: boolean; near: boolean; story: Story };
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** 0→1 while the scroll runs from a to b. */
const part = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
/** Wraps the live picture. Shadows are dropped while it moves: redrawing them every frame makes scrolling heavy. */
const live = (joined: boolean) => cn('absolute inset-0', !joined && 'pointer-events-none [&_svg]:[filter:none]!');

/** Headphones: torn paper strips slide in and join. */
function PaperIntro({ p, open, move, joined, near, story }: Intro) {
  return (
    <>
      <div className={cn('absolute inset-0', !joined && 'invisible')}><Stage story={story} still={!joined} open={open} move={move} shown={joined} /></div>
      {near && (
        <div className={cn('absolute inset-0 [&_svg]:[filter:none]!', joined && 'invisible')} aria-hidden="true" inert>
          {CLIPS.map((_, k) => <Strip key={k} k={k} p={p}><Stage story={story} still open={open} move={move} shown={false} /></Strip>)}
        </div>
      )}
    </>
  );
}

/** Earbuds: sound waves burst outwards from the middle, the last one opens onto the picture. */
function Wave({ p, lead, className }: { p: MotionValue<number>; lead: number; className: string }) {
  const clipPath = useTransform(p, (v) => `circle(${(part(v + lead, 0.2, 0.62) ** 1.6 * 82).toFixed(2)}vmax at 50% 56%)`);
  return <motion.div className={cn('absolute inset-0', className)} style={{ clipPath }} />;
}
function SoundIntro({ p, open, move, joined, story }: Intro) {
  const clipPath = useTransform(p, (v) => `circle(${(part(v, 0.2, 0.62) ** 1.6 * 82).toFixed(2)}vmax at 50% 56%)`);
  return (
    <>
      {!joined && [['bg-bark-deep', 0.1], ['bg-ember', 0.075], ['bg-cream', 0.05], ['bg-forest', 0.025]].map(([c, lead]) => <Wave key={c} p={p} lead={lead as number} className={c as string} />)}
      <motion.div className={live(joined)} style={{ clipPath }} inert={!joined}><Stage story={story} still={!joined} open={open} move={move} shown={joined} /></motion.div>
    </>
  );
}

/** Charging: the screen is an empty battery that fills from 0 to 100%. */
function liquid(v: number, lead: number) {
  const level = 104 - part(v + lead, 0.3, 0.62) * 112;
  const pts = Array.from({ length: 33 }, (_, i) => `${((i / 32) * 100).toFixed(1)}% ${(level + Math.sin((i / 32) * Math.PI * 3 + v * 34 + lead * 60) * 2.6).toFixed(2)}%`);
  return `polygon(${pts.join(',')},100% 101%,0% 101%)`;
}
function FillIntro({ p, open, move, joined, story }: Intro) {
  const front = useTransform(p, (v) => liquid(v, 0));
  const back = useTransform(p, (v) => liquid(v, 0.025));
  const percent = useTransform(p, (v) => `${Math.round(part(v, 0.3, 0.6) * 100)}%`);
  return (
    <>
      {!joined && (
        <div className="absolute inset-0 bg-bark-deep" aria-hidden="true">
          <motion.p className="absolute inset-x-0 top-[34%] text-center font-display text-[34vw] font-bold leading-none text-amber/90 lg:text-[19vw]">{percent}</motion.p>
          <motion.div className="absolute inset-0 bg-amber" style={{ clipPath: back }} />
        </div>
      )}
      <motion.div className={live(joined)} style={{ clipPath: front }} inert={!joined}><Stage story={story} still={!joined} open={open} move={move} shown={joined} /></motion.div>
    </>
  );
}

/** Repair: the workshop shutter rolls up. */
function ShutterIntro({ p, open, move, joined, story }: Intro) {
  const y = useTransform(p, (v) => `${(-104 * part(v, 0.4, 0.63) ** 1.4).toFixed(2)}%`);
  return (
    <>
      <div className={live(joined)} inert={!joined}><Stage story={story} still={!joined} open={open} move={move} shown={joined} /></div>
      {!joined && (
        <motion.div className="absolute inset-0 bg-forest shadow-[0_24px_50px_rgb(0_0_0/.45)] will-change-transform" style={{ y }} aria-hidden="true">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(180deg,rgb(255_255_255/.16)_0_3px,transparent_3px_34px,rgb(0_0_0/.34)_38px_44px)]" />
          <div className="absolute inset-x-0 top-[36%] text-center text-cream">
            <p className="font-display text-[15vw] font-bold leading-none lg:text-[9vw]">Tech Forest</p>
            <p className="mt-4 text-sm font-semibold uppercase tracking-[.35em] text-amber lg:text-xl">Repair workshop</p>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-9 bg-bark-deep" />
          <div className="absolute bottom-2 left-1/2 h-5 w-32 -translate-x-1/2 rounded-full bg-amber" />
        </motion.div>
      )}
    </>
  );
}

/** Watch: one turn of a clock hand wipes the picture in. */
function ClockIntro({ p, open, move, joined, story }: Intro) {
  const turn = useTransform(p, (v) => part(v, 0.3, 0.62) * 360);
  const maskImage = useTransform(turn, (d) => (d >= 360 ? 'none' : `conic-gradient(at 50% 56%, #000 ${d.toFixed(2)}deg, transparent ${(d + 0.2).toFixed(2)}deg)`));
  return (
    <>
      {!joined && (
        <div className="absolute inset-0 bg-sand" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="absolute left-1/2 top-[56%] h-[33vmin] w-1.5 origin-top" style={{ transform: `translateX(-50%) rotate(${i * 30 + 180}deg)` }}>
              <span className={cn('absolute bottom-0 left-0 w-full rounded-full', i % 3 ? 'h-[3vmin] bg-bark/40' : 'h-[6vmin] bg-ember')} />
            </span>
          ))}
        </div>
      )}
      <motion.div className={live(joined)} style={{ maskImage }} inert={!joined}><Stage story={story} still={!joined} open={open} move={move} shown={joined} /></motion.div>
      {!joined && (
        <div className="absolute left-1/2 top-[56%]" aria-hidden="true">
          <motion.span className="absolute bottom-0 left-0 -ml-[3px] h-[120vmax] w-1.5 origin-bottom bg-ember" style={{ rotate: turn }} />
          <span className="absolute -left-4 -top-4 size-8 rounded-full border-4 border-ember bg-cream" />
        </div>
      )}
    </>
  );
}

/** How the device itself travels while its entrance plays: start values, all ending at rest. */
const INTROS = {
  headphones: { Intro: PaperIntro, from: { scale: 1.9, rotate: 0, y: 0 } },
  earbuds: { Intro: SoundIntro, from: { scale: 2.3, rotate: -24, y: 0 } },
  charging: { Intro: FillIntro, from: { scale: 1.5, rotate: 0, y: 60 } },
  repair: { Intro: ShutterIntro, from: { scale: 1.7, rotate: 0, y: -12 } },
  gadgets: { Intro: ClockIntro, from: { scale: 1.8, rotate: 50, y: 0 } },
} satisfies Record<keyof typeof STORIES, { Intro: (i: Intro) => ReactNode; from: { scale: number; rotate: number; y: number } }>;

export function ScrollStory({ name }: { name: keyof typeof STORIES }) {
  const { Intro, from } = INTROS[name];
  const ref = useRef<HTMLElement>(null);
  const near = useInView(ref, { margin: '40% 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0005 });
  const away = useTransform(p, [0.38, 0.8], [1, 0], { ease: (t) => 1 - (1 - t) ** 2 });
  const scale = useTransform(away, [0, 1], [1, from.scale]);
  const rotate = useTransform(away, [0, 1], [0, from.rotate]);
  const y = useTransform(away, [0, 1], ['0%', `${from.y}%`]);
  const open = useTransform(p, [JOINED, 0.92], [0, 1]);
  const [joined, setJoined] = useState(false);
  useMotionValueEvent(p, 'change', (v) => setJoined(v >= JOINED));
  return (
    <MotionConfig reducedMotion="never">
      <section ref={ref} className="relative h-[215svh]">
        <div className="sticky top-0 isolate h-svh overflow-hidden">
          <Intro p={p} open={open} move={{ scale, rotate, y }} joined={joined} near={near} story={STORIES[name]} />
        </div>
      </section>
    </MotionConfig>
  );
}
