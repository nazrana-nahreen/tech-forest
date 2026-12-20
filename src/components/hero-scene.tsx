'use client';
import { useT } from '@/components/lang';
/* Hero picture: boxes, cart and gadgets cut into layers. In a loop the gadgets jump into the orange box, the box shakes and
   opens, they float out, then settle back down. All positions are pixels of the artwork, 1024 wide. */
import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { cn } from '@/lib/utils';

const W = 1024, H = 800, LOOP = 17;
type Box = [x: number, y: number, w: number, h: number];
const place = ([x, y, w, h]: Box) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` });
/** Artwork pixels as a share of the stage width, so the movement scales with it. */
const u = (px: number) => `${((px / W) * 100).toFixed(3)}cqw`;
const MOUTH = { x: 450, over: 255, inside: 405 }; // above and inside the orange box

type Gadget = { id: string; at: Box; shade: Box; float: [x: number, y: number]; tilt: number };
const GADGETS: Gadget[] = [
  { id: 'case', at: [670, 721, 69, 57], shade: [652, 718, 102, 79], float: [318, 262], tilt: -14 },
  { id: 'watch', at: [576, 672, 68, 86], shade: [572, 649, 91, 128], float: [462, 150], tilt: 12 },
  { id: 'mobile', at: [457, 692, 133, 62], shade: [437, 691, 145, 78], float: [132, 345], tilt: -18 },
  { id: 'headphones', at: [707, 598, 111, 132], shade: [686, 600, 145, 138], float: [150, 168], tilt: -10 },
  { id: 'camera', at: [350, 607, 133, 127], shade: [328, 642, 177, 114], float: [308, 96], tilt: 8 },
];

/** One gadget's round trip: floor → box → floating → floor. `n` staggers the order. */
function trip(g: Gadget, n: number) {
  const cx = g.at[0] + g.at[2] / 2, cy = g.at[1] + g.at[3] / 2;
  const go = 0.11 + n * 0.035, out = 0.5 + n * 0.032, back = 0.82 + n * 0.02;
  const [fx, fy] = [g.float[0] - cx, g.float[1] - cy];
  const bx = MOUTH.x - cx, over = MOUTH.over - cy, inside = MOUTH.inside - cy;
  const t = g.tilt;
  // time, x, y, scale, rotate
  const k: [number, number, number, number, number][] = [
    [0, 0, 0, 1, 0], [go, 0, 0, 1, 0],
    [go + 0.05, bx, over, 0.85, t],
    [go + 0.08, bx, inside, 0.58, 0], [out, bx, inside, 0.58, 0],
    [out + 0.03, bx, over, 0.8, -t],
    [out + 0.075, fx, fy, 1.2, t], [0.72 + n * 0.004, fx, fy - 16, 1.2, t * 0.4], [0.77 + n * 0.004, fx, fy + 8, 1.2, t],
    [back, fx, fy - 8, 1.2, t * 0.5],
    [back + 0.05, 0, 0, 1, 0], [back + 0.062, 0, -12, 1, 0], [back + 0.074, 0, 0, 1, 0], [1, 0, 0, 1, 0],
  ];
  return {
    animate: { x: k.map((f) => u(f[1])), y: k.map((f) => u(f[2])), scale: k.map((f) => f[3]), rotate: k.map((f) => f[4]) },
    transition: { duration: LOOP, times: k.map((f) => f[0]), repeat: Infinity, ease: 'easeInOut' as const },
    // each gadget is drawn twice, in front of and behind the box; only one of the two shows at any time
    front: { animate: { opacity: [1, 1, 0, 0, 1, 1] }, transition: { duration: LOOP, times: [0, go + 0.05, go + 0.0501, out + 0.03, out + 0.0301, 1], repeat: Infinity, ease: 'linear' as const } },
    behind: { animate: { opacity: [0, 0, 1, 1, 0, 0] }, transition: { duration: LOOP, times: [0, go + 0.05, go + 0.0501, out + 0.03, out + 0.0301, 1], repeat: Infinity, ease: 'linear' as const } },
    fade: { animate: { opacity: [1, 1, 0, 0, 1, 1] }, transition: { duration: LOOP, times: [0, go, go + 0.02, back + 0.025, back + 0.05, 1], repeat: Infinity, ease: 'linear' as const } },
  };
}
const TRIPS = GADGETS.map((g, i) => ({ ...g, ...trip(g, i) }));

/* The box opens to take the gadgets in, shuts and shakes, opens again, then shuts. */
const LID = [0, 0.09, 0.12, 0.35, 0.375, 0.465, 0.485, 0.72, 0.75, 1];
const lid = { duration: LOOP, times: LID, repeat: Infinity, ease: 'easeInOut' as const };
const flap = (shut: string, open: string) => [shut, shut, open, open, shut, shut, open, open, shut, shut];
const BACK = flap('M407 344L544 353L544 353L407 344Z', 'M407 344L544 353L556 306L412 294Z');
const LEFT = flap('M358 347L407 344L407 344L358 347Z', 'M358 347L407 344L372 300L318 316Z');
const FRONT = flap('M358 347L488 349L488 349L358 347Z', 'M358 347L488 349L480 388L344 384Z');
const RIGHT = flap('M488 349L544 353L544 353L488 349Z', 'M488 349L544 353L572 376L512 382Z');
const art = 'pointer-events-none absolute inset-0 size-full overflow-visible';

export function HeroScene() {
  const tr = useT();
  const ref = useRef<HTMLDivElement>(null);
  const run = useInView(ref, { margin: '100px' }); // rest while scrolled away
  const loop = <A, T>(animate: A, transition: T) => (run ? { animate, transition } : {});
  const img = (name: string) => `/images/hero/${name}.webp`;
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[560px] lg:max-w-[610px]">
      <div ref={ref} role="img" aria-label={tr("Headphones, a camera, a watch, a phone and earbuds floating out of a Tech Forest delivery box")}
        className="relative isolate [container-type:inline-size]" style={{ aspectRatio: `${W} / ${H}` }}>
        <div className="absolute -left-[4%] -top-[6%] size-[62%] rounded-full bg-[radial-gradient(circle,rgb(247_226_184/.5),rgb(242_161_58/.2)_45%,transparent_70%)]" />
        {/* a patch of light with soft shadows in it, so things stand on something */}
        <div className="absolute inset-x-[-2%] bottom-[-4%] h-[38%] bg-[radial-gradient(closest-side,rgb(120_150_118/.4),rgb(140_165_138/.18)_60%,transparent)]" />
        <div className="absolute bottom-[10%] left-[10%] h-[8%] w-[24%] rounded-[50%] bg-forest-deep/25 blur-lg" />
        <div className="absolute bottom-[11%] left-[26%] h-[10%] w-[68%] rounded-[50%] bg-forest-deep/30 blur-xl" />
        <img src={img('base')} alt="" className="absolute" style={place([0, 0, 1024, 874])} />

        {/* inside of the box and the far flaps, behind whatever drops in */}
        <svg viewBox={`0 0 ${W} ${H}`} className={cn(art, 'z-[4]')} aria-hidden="true">
          <motion.path key={`b${run}`} fill="#a9471b" d={BACK[0]} {...loop({ d: BACK }, lid)} />
          <motion.path key={`l${run}`} fill="#bd5422" d={LEFT[0]} {...loop({ d: LEFT }, lid)} />
          <path d="M358 347L488 349L544 353L407 344Z" fill="#3a170a" />
        </svg>

        {TRIPS.map((g) => (
          <motion.img key={`s-${g.id}-${run}`} src={img(`shade-${g.id}`)} alt="" className="absolute z-[3]" style={place(g.shade)} {...loop(g.fade.animate, g.fade.transition)} />
        ))}
        <img src={img('shade-tiny')} alt="" className="absolute z-[3]" style={place([747, 701, 171, 95])} />

        {/* orange box: shakes while shut */}
        <motion.div key={`box-${run}`} className="absolute inset-0 z-10" style={{ transformOrigin: '44% 52%' }}
          {...loop({ rotate: [0, 0, -1.6, 1.6, -1.6, 1.6, -1, 0, 0], y: [u(0), u(0), u(-5), u(0), u(-5), u(0), u(-3), u(0), u(0)] },
            { duration: LOOP, times: [0, 0.385, 0.398, 0.411, 0.424, 0.437, 0.45, 0.462, 1], repeat: Infinity, ease: 'easeInOut' })}>
          <img src={img('box')} alt="" className="absolute" style={place([358, 347, 187, 110])} />
          <svg viewBox={`0 0 ${W} ${H}`} className={art} aria-hidden="true">
            <motion.path fill="#d9713a" d="M358 347L488 349.5L544 353.5L407 344Z" {...loop({ opacity: [1, 1, 0, 0, 1, 1, 0, 0, 1, 1] }, lid)} />
            <motion.path fill="#c25a27" d={RIGHT[0]} {...loop({ d: RIGHT }, lid)} />
            <motion.path fill="#ec8850" d={FRONT[0]} {...loop({ d: FRONT }, lid)} />
          </svg>
        </motion.div>

        {/* the big phone hovers all the time */}
        <motion.img key={`phone-${run}`} src={img('phone')} alt="" className="absolute z-[12]" style={place([516, 146, 286, 528])}
          {...loop({ y: [u(0), u(-13), u(0)] }, { duration: LOOP / 4, repeat: Infinity, ease: 'easeInOut' })} />

        <motion.img key={`tiny-${run}`} src={img('tiny')} alt="" className="absolute z-[29]" style={place([763, 712, 136, 67])}
          {...loop({ y: [u(0), u(0), u(-26), u(0), u(-5), u(0), u(0)] }, { duration: LOOP, times: [0, 0.52, 0.56, 0.6, 0.612, 0.624, 1], repeat: Infinity, ease: 'easeInOut' })} />

        {(['behind', 'front'] as const).map((side) => TRIPS.map((g) => (
          <motion.div key={`${side}-${g.id}-${run}`} className={cn('absolute will-change-transform', side === 'front' ? 'z-30' : 'z-[5]')} style={place(g.at)} {...loop(g.animate, g.transition)}>
            <motion.img src={img(g.id)} alt="" className={cn('size-full', side === 'behind' && 'opacity-0')} {...loop(g[side].animate, g[side].transition)} />
          </motion.div>
        )))}
      </div>
    </motion.div>
  );
}
