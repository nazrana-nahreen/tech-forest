'use client';
/* Original, unbranded device illustrations for the hero slider. No real product, logo or brand is depicted. */
import { useId, type ReactNode } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';

const useGid = () => 'd' + useId().replace(/[^a-z0-9]/gi, '');
const LOOP = { repeat: Infinity, ease: 'easeInOut' as const };
const swap = { transition: 'stop-color .9s ease, fill .9s ease, stroke .9s ease' };

export type Tone = { name: string; light: string; base: string; dark: string };

/* ---------------- over-ear headphones ---------------- */
export function Headphones({ tone, still }: { tone: Tone; still: boolean }) {
  const g = useGid();
  const cup = (
    <g>
      <rect x="92" y="226" width="40" height="142" rx="20" fill="#1c1916" />
      <rect x="97" y="234" width="14" height="126" rx="7" fill="#fff" opacity=".08" />
      <rect x="26" y="212" width="84" height="170" rx="42" fill={`url(#${g}c)`} />
      <rect x="36" y="226" width="14" height="142" rx="7" fill="#fff" opacity=".28" />
      <ellipse cx="72" cy="297" rx="20" ry="46" fill="none" style={{ stroke: tone.dark, ...swap }} strokeWidth="2.5" opacity=".7" />
    </g>
  );
  return (
    <svg viewBox="0 0 400 410" className="w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${g}c`} x1="0" x2="1" y1="0" y2=".6">
          <stop offset="0" style={{ stopColor: tone.light, ...swap }} />
          <stop offset=".45" style={{ stopColor: tone.base, ...swap }} />
          <stop offset="1" style={{ stopColor: tone.dark, ...swap }} />
        </linearGradient>
        <linearGradient id={`${g}m`} x1="0" x2="1"><stop offset="0" stopColor="#f3f1ec" /><stop offset=".5" stopColor="#8f8c86" /><stop offset="1" stopColor="#dedbd4" /></linearGradient>
      </defs>
      <path d="M72 214C62 92 124 26 200 26s138 66 128 188" fill="none" stroke={`url(#${g}m)`} strokeWidth="13" strokeLinecap="round" />
      <path d="M86 138C104 66 148 32 200 32s96 34 114 106" fill="none" stroke={`url(#${g}c)`} strokeWidth="36" strokeLinecap="round" />
      <path d="M102 138C118 82 154 54 200 54s82 28 98 84" fill="none" stroke="#1c1916" strokeWidth="13" strokeLinecap="round" opacity=".85" />
      <path d="M104 92C130 52 162 36 200 36" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".35" />
      <motion.g animate={still ? undefined : { rotate: [0, 2.5, 0] }} transition={{ ...LOOP, duration: 3.2 }}>{cup}</motion.g>
      <g transform="translate(400 0) scale(-1 1)">
        <motion.g animate={still ? undefined : { rotate: [0, 2.5, 0] }} transition={{ ...LOOP, duration: 3.2 }}>{cup}</motion.g>
      </g>
    </svg>
  );
}

/* ---------------- phone ---------------- */
export function Phone({ still, children, frame = '#2c3a30' }: { still: boolean; children?: ReactNode; frame?: string }) {
  const g = useGid();
  return (
    <svg viewBox="0 0 240 490" className="w-full overflow-visible drop-shadow-[0_34px_34px_rgb(20_12_6/.38)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${g}f`} x1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5efe2" /><stop offset=".18" stopColor={frame} /><stop offset=".8" stopColor={frame} /><stop offset="1" stopColor="#c8b79c" /></linearGradient>
        <linearGradient id={`${g}w`} x1="0" x2="0" y2="1"><stop offset="0" stopColor="#12301b" /><stop offset=".6" stopColor="#1f4d2b" /><stop offset="1" stopColor="#0b1d10" /></linearGradient>
        <linearGradient id={`${g}s`} x1="0" x2="1" y2=".5"><stop offset=".2" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".16" /><stop offset=".52" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id={`${g}k`}><rect x="11" y="11" width="218" height="468" rx="31" /></clipPath>
      </defs>
      <rect x="236" y="130" width="6" height="58" rx="3" fill={frame} />
      <rect x="236" y="204" width="6" height="34" rx="3" fill={frame} />
      <rect width="240" height="490" rx="42" fill={`url(#${g}f)`} />
      <rect x="6" y="6" width="228" height="478" rx="36" fill="#0c0b0a" />
      <g clipPath={`url(#${g}k)`}>
        <rect x="11" y="11" width="218" height="468" fill={`url(#${g}w)`} />
        <path d="M0 400l34-62 30 46 34-74 38 70 30-48 34 60 40-56v160H0z" fill="#0b1d10" opacity=".75" />
        {children}
        {!still && <motion.rect x="11" y="11" width="218" height="468" fill={`url(#${g}s)`} initial={{ x: -230 }} animate={{ x: 250 }} transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }} />}
      </g>
      <circle cx="120" cy="31" r="7" fill="#050505" />
    </svg>
  );
}

const BARS = [30, 62, 44, 88, 56, 104, 70, 92, 48, 76, 36, 58];
export function PlayerScreen({ still }: { still: boolean }) {
  return (
    <g>
      <circle cx="120" cy="158" r="66" fill="#f2a13a" />
      {[54, 42, 30, 18].map((r) => <circle key={r} cx="120" cy="158" r={r} fill="none" stroke="#7a3d10" strokeWidth="3" opacity=".45" />)}
      <circle cx="120" cy="158" r="7" fill="#12301b" />
      {BARS.map((h, i) => (
        <motion.rect key={i} x={33 + i * 15} y={322 - h / 2} width="8" height={h} rx="4" fill="#f7f2e8"
          animate={still ? undefined : { scaleY: [0.35, 1, 0.5, 0.85, 0.35] }} transition={{ ...LOOP, duration: 1.3 + (i % 4) * 0.22, delay: i * 0.07 }} />
      ))}
      <circle cx="120" cy="424" r="23" fill="#e8692a" />
      <path d="M113 415v18M127 415v18" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M66 414v20l-16-10zM174 414v20l16-10z" fill="#f7f2e8" />
    </g>
  );
}

export function ChargeScreen({ still, open }: { still: boolean; open: MotionValue<number> }) {
  const charge = useTransform(open, [0.4, 1], [0.08, 0.86]);
  return (
    <g>
      <circle cx="120" cy="220" r="74" fill="none" stroke="#f7f2e8" strokeOpacity=".15" strokeWidth="13" />
      <g transform="rotate(-90 120 220)">
        <motion.circle cx="120" cy="220" r="74" fill="none" stroke="#f2a13a" strokeWidth="13" strokeLinecap="round" style={{ pathLength: charge }} />
      </g>
      <motion.path d="M128 172l-34 56h24l-8 42 36-58h-25z" fill="#f7f2e8" animate={still ? undefined : { opacity: [1, 0.45, 1] }} transition={{ ...LOOP, duration: 1.6 }} />
      <rect x="62" y="350" width="116" height="10" rx="5" fill="#f7f2e8" opacity=".85" />
      <rect x="84" y="372" width="72" height="8" rx="4" fill="#f7f2e8" opacity=".4" />
    </g>
  );
}

/* ---------------- earbuds in an open case ---------------- */
function Bud({ flip, g }: { flip?: boolean; g: string }) {
  return (
    <g transform={flip ? 'translate(320 0) scale(-1 1)' : undefined}>
      <rect x="112" y="58" width="24" height="112" rx="12" fill={`url(#${g}b)`} />
      <ellipse cx="112" cy="66" rx="33" ry="30" fill={`url(#${g}b)`} />
      <ellipse cx="84" cy="74" rx="13" ry="17" fill="#2b1a10" transform="rotate(-16 84 74)" />
      <ellipse cx="119" cy="52" rx="13" ry="7" fill="#fff" opacity=".75" />
      <rect x="121" y="92" width="5" height="34" rx="2.5" fill="#c9bfae" />
    </g>
  );
}
export function Earbuds({ still, open }: { still: boolean; open: MotionValue<number> }) {
  const g = useGid();
  const left = useTransform(open, [0, 0.6], [104, 0]);
  const right = useTransform(open, [0.25, 0.9], [104, 0]);
  return (
    <svg viewBox="0 0 320 330" className="w-full overflow-visible drop-shadow-[0_30px_26px_rgb(20_12_6/.4)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${g}b`} x1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".6" stopColor="#efe7d8" /><stop offset="1" stopColor="#b9ab95" /></linearGradient>
        <linearGradient id={`${g}c`} x1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf8" /><stop offset=".55" stopColor="#efe7d8" /><stop offset="1" stopColor="#ab9c85" /></linearGradient>
        <linearGradient id={`${g}i`} x1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8ccb7" /><stop offset="1" stopColor="#8d7f69" /></linearGradient>
      </defs>
      <rect x="34" y="70" width="252" height="130" rx="58" fill={`url(#${g}c)`} />
      <rect x="46" y="82" width="228" height="112" rx="48" fill={`url(#${g}i)`} />
      <motion.g style={{ y: left }}><Bud g={g} /></motion.g>
      <motion.g style={{ y: right }}><Bud g={g} flip /></motion.g>
      <path d="M26 176h268v52c0 52-36 86-86 86h-96c-50 0-86-34-86-86z" fill={`url(#${g}c)`} />
      <path d="M26 176h268" stroke="#fff" strokeWidth="4" />
      <path d="M52 206c0 42 20 74 52 86" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" opacity=".8" />
      <motion.circle cx="160" cy="232" r="6" fill="#4f9a3f" animate={still ? undefined : { opacity: [1, 0.2, 1] }} transition={{ ...LOOP, duration: 1.8 }} />
    </svg>
  );
}

/* ---------------- power bank and wall adapter ---------------- */
export function PowerBank({ still }: { still: boolean }) {
  const g = useGid();
  return (
    <svg viewBox="0 0 190 330" className="w-full overflow-visible drop-shadow-[0_30px_26px_rgb(0_0_0/.45)]" aria-hidden="true">
      <defs><linearGradient id={g} x1="0" x2="1" y2=".4"><stop offset="0" stopColor="#ffb06f" /><stop offset=".3" stopColor="#e8692a" /><stop offset="1" stopColor="#8f3510" /></linearGradient></defs>
      <rect width="190" height="330" rx="34" fill={`url(#${g})`} />
      <rect x="14" y="30" width="11" height="270" rx="5.5" fill="#fff" opacity=".28" />
      <rect x="44" y="10" width="38" height="12" rx="6" fill="#2b1a10" />
      <rect x="108" y="10" width="38" height="12" rx="3" fill="#2b1a10" />
      <path d="M106 112l-42 68h29l-9 50 43-70H97z" fill="#fff4e4" />
      {[0, 1, 2, 3].map((i) => (
        <motion.circle key={i} cx={62 + i * 22} cy="284" r="6" fill="#fff4e4" initial={{ opacity: 0.2 }}
          animate={still ? { opacity: 1 } : { opacity: [0.2, 1, 1, 0.2] }} transition={still ? undefined : { duration: 2.8, times: [0, 0.2 + i * 0.18, 0.94, 1], repeat: Infinity }} />
      ))}
    </svg>
  );
}
export function Adapter() {
  const g = useGid();
  return (
    <svg viewBox="0 0 200 210" className="w-full overflow-visible drop-shadow-[0_26px_22px_rgb(0_0_0/.45)]" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffdf8" /><stop offset=".6" stopColor="#ece2cf" /><stop offset="1" stopColor="#a8987d" /></linearGradient>
        <linearGradient id={`${g}p`} x1="0" x2="1"><stop offset="0" stopColor="#f4f4f4" /><stop offset="1" stopColor="#77736c" /></linearGradient>
      </defs>
      <rect x="54" y="0" width="17" height="60" rx="8" fill={`url(#${g}p)`} />
      <rect x="129" y="0" width="17" height="60" rx="8" fill={`url(#${g}p)`} />
      <rect x="20" y="48" width="160" height="162" rx="34" fill={`url(#${g})`} />
      <rect x="34" y="78" width="10" height="100" rx="5" fill="#fff" />
      <rect x="76" y="188" width="48" height="13" rx="6.5" fill="#2b1a10" />
      <circle cx="100" cy="118" r="22" fill="none" stroke="#c8955f" strokeWidth="4" />
      <path d="M103 104l-10 15h8l-3 13 10-17h-7z" fill="#e8692a" />
    </svg>
  );
}

/* ---------------- round smart watch ---------------- */
export function Watch({ still, open }: { still: boolean; open: MotionValue<number> }) {
  const g = useGid();
  const ring = useTransform(open, [0, 1], [0.02, 0.72]);
  return (
    <svg viewBox="0 0 280 500" className="w-full overflow-visible drop-shadow-[0_34px_30px_rgb(0_0_0/.5)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${g}s`} x1="0" x2="1"><stop offset="0" stopColor="#3f7a4c" /><stop offset=".5" stopColor="#2a5a36" /><stop offset="1" stopColor="#12301b" /></linearGradient>
        <linearGradient id={`${g}m`} x1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff8ea" /><stop offset=".4" stopColor="#c8955f" /><stop offset=".7" stopColor="#7d5430" /><stop offset="1" stopColor="#ecd3ae" /></linearGradient>
        <radialGradient id={`${g}f`}><stop offset="0" stopColor="#1f4d2b" /><stop offset="1" stopColor="#07130a" /></radialGradient>
      </defs>
      <path d="M78 150L92 18q2-18 20-18h56q18 0 20 18l14 132zM78 350l14 132q2 18 20 18h56q18 0 20-18l14-132z" fill={`url(#${g}s)`} />
      {[412, 434, 456].map((y) => <circle key={y} cx="140" cy={y} r="5" fill="#0b1d10" />)}
      <rect x="262" y="232" width="16" height="36" rx="6" fill={`url(#${g}m)`} />
      <circle cx="140" cy="250" r="128" fill={`url(#${g}m)`} />
      <circle cx="140" cy="250" r="112" fill="#070605" />
      <circle cx="140" cy="250" r="106" fill={`url(#${g}f)`} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? 'M140 156v9' : 'M140 154v16'} stroke="#f7f2e8" strokeWidth={i % 3 ? 2.5 : 5} strokeLinecap="round" transform={`rotate(${i * 30} 140 250)`} />)}
      <circle cx="140" cy="250" r="72" fill="none" stroke="#f7f2e8" strokeOpacity=".12" strokeWidth="9" />
      <g transform="rotate(-90 140 250)">
        <motion.circle cx="140" cy="250" r="72" fill="none" stroke="#e8692a" strokeWidth="9" strokeLinecap="round" style={{ pathLength: ring }} />
      </g>
      <motion.path d="M86 296h26l9-20 13 38 11-26 7 8h42" fill="none" stroke="#f2a13a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }} transition={still ? undefined : { delay: 1.4, duration: 1.8, repeat: Infinity, repeatDelay: 0.8 }} />
      <path d="M140 250v-44" stroke="#f7f2e8" strokeWidth="8" strokeLinecap="round" transform="rotate(305 140 250)" />
      <path d="M140 250v-66" stroke="#f7f2e8" strokeWidth="5" strokeLinecap="round" transform="rotate(54 140 250)" />
      {/* the invisible circle keeps the hand's rotation centred on the dial */}
      <motion.g animate={still ? undefined : { rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}>
        <circle cx="140" cy="250" r="86" fill="transparent" />
        <path d="M140 266v-100" stroke="#f2a13a" strokeWidth="2.5" />
      </motion.g>
      <circle cx="140" cy="250" r="7" fill="#f2a13a" />
      <path d="M62 196a96 96 0 0 1 66-44" stroke="#fff" strokeOpacity=".25" strokeWidth="9" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* ---------------- fabric speaker ---------------- */
export function Speaker({ still }: { still: boolean }) {
  const g = useGid();
  const body = 'M8 42v264c0 24 54 44 122 44s122-20 122-44V42z';
  return (
    <svg viewBox="0 0 260 350" className="w-full overflow-visible drop-shadow-[0_34px_30px_rgb(0_0_0/.5)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${g}b`} x1="0" x2="1"><stop offset="0" stopColor="#7d2c09" /><stop offset=".3" stopColor="#f08648" /><stop offset=".65" stopColor="#d2581f" /><stop offset="1" stopColor="#5d1f05" /></linearGradient>
        <pattern id={`${g}p`} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4l4-4 4 4-4 4z" fill="#2b1a10" opacity=".28" /></pattern>
      </defs>
      <path d={body} fill={`url(#${g}b)`} />
      <path d={body} fill={`url(#${g}p)`} />
      <path d="M8 290v16c0 24 54 44 122 44s122-20 122-44v-16c0 24-54 44-122 44S8 314 8 290z" fill="#2b1a10" />
      <ellipse cx="130" cy="42" rx="122" ry="38" fill="#2b1a10" />
      <motion.ellipse cx="130" cy="42" rx="98" ry="28" fill="none" stroke="#ffd28c" strokeWidth="6" animate={still ? undefined : { opacity: [0.4, 1, 0.4] }} transition={{ ...LOOP, duration: 1.1 }} />
      <path d="M118 42h24M130 34v16" stroke="#f7f2e8" strokeWidth="4" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.rect key={i} x={82 + i * 21} y="150" width="11" height="88" rx="5.5" fill="#fff0d8" animate={still ? undefined : { scaleY: [0.25, 1, 0.4, 0.8, 0.25] }} transition={{ ...LOOP, duration: 1 + i * 0.17 }} />
      ))}
    </svg>
  );
}

/* ---------------- a phone taken apart, in real CSS 3D ---------------- */
const W = 220, H = 440;
const PARTS: { label: string; art: ReactNode }[] = [
  {
    label: 'Back cover',
    art: (
      <>
        <rect width={W} height={H} rx="36" fill="#1f4d2b" />
        <rect x="5" y="5" width={W - 10} height={H - 10} rx="32" fill="none" stroke="#6f9a52" strokeWidth="2" />
        <rect x="20" y="20" width="76" height="108" rx="26" fill="#12301b" />
        {[50, 96].map((y) => <g key={y}><circle cx="58" cy={y} r="19" fill="#060906" /><circle cx="58" cy={y} r="9" fill="#2f4d66" /></g>)}
      </>
    ),
  },
  {
    label: 'Battery',
    art: (
      <>
        <rect width={W} height={H} rx="36" fill="#c8955f" fillOpacity=".35" stroke="#a8743f" strokeWidth="5" />
        <rect x="34" y="156" width="152" height="236" rx="14" fill="#2b2520" />
        <rect x="34" y="156" width="152" height="34" rx="14" fill="#e8692a" />
        <path d="M118 220l-36 62h26l-8 48 40-66h-27z" fill="#f2a13a" />
      </>
    ),
  },
  {
    label: 'Board',
    art: (
      <>
        <path d="M18 18h184v130H112v178H18z" fill="#2f6b3c" stroke="#8fbf78" strokeWidth="3" />
        <rect x="36" y="38" width="66" height="66" rx="6" fill="#14110f" />
        <rect x="122" y="46" width="60" height="44" rx="5" fill="#14110f" />
        <rect x="36" y="124" width="46" height="62" rx="5" fill="#b9b4aa" />
        <rect x="36" y="206" width="60" height="38" rx="5" fill="#14110f" />
        <path d="M102 70h20M69 104v20M59 186v20M66 244v60h30" stroke="#f2a13a" strokeWidth="4" fill="none" />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={122 + i * 15} cy="122" r="5" fill="#f2a13a" />)}
      </>
    ),
  },
  {
    label: 'Screen',
    art: (
      <>
        <rect width={W} height={H} rx="36" fill="#14110f" />
        <rect x="9" y="9" width={W - 18} height={H - 18} rx="28" fill="#f2a13a" />
        <path d="M9 330l44-84 36 58 40-92 46 92 36-46v145q0 28-28 28H37q-28 0-28-28z" fill="#12301b" />
        <circle cx="150" cy="130" r="34" fill="#fff0d8" />
        <circle cx="110" cy="28" r="6" fill="#14110f" />
        <path d="M40 9h60L30 250H9V37Q9 9 40 9z" fill="#fff" opacity=".16" />
      </>
    ),
  },
];
function Part({ i, open, children }: { i: number; open: MotionValue<number>; children: ReactNode }) {
  const z = useTransform(open, [0.25, 1], [i * 5, i * 88 - 60]);
  return <motion.div className="absolute inset-0" style={{ z }}>{children}</motion.div>;
}
function PartLabel({ i, open, children }: { i: number; open: MotionValue<number>; children: ReactNode }) {
  const opacity = useTransform(open, [0.6 + i * 0.07, 0.75 + i * 0.07], [0, 1]);
  const x = useTransform(opacity, [0, 1], [24, 0]);
  return (
    <motion.li className="flex items-center gap-2 text-xs font-semibold text-bark-deep sm:text-sm" style={{ opacity, x }}>
      <span className="h-px w-5 bg-bark-deep/50 sm:w-9" />{children}
    </motion.li>
  );
}
export function ExplodedPhone({ open }: { open: MotionValue<number> }) {
  const rotateX = useTransform(open, [0, 0.5], [0, 60]);
  const rotateZ = useTransform(open, [0, 0.5], [0, -42]);
  return (
    <div className="absolute inset-0 [perspective:1500px]">
      <motion.div className="absolute left-[40%] top-[64%] aspect-[1/2] w-[34%] lg:top-[56%] lg:w-[36%] [transform-style:preserve-3d]" style={{ x: '-50%', y: '-50%', rotateX, rotateZ }}>
        {PARTS.map((p, i) => (
          <Part key={p.label} i={i} open={open}><svg viewBox={`0 0 ${W} ${H}`} className="size-full overflow-visible" aria-hidden="true">{p.art}</svg></Part>
        ))}
      </motion.div>
      <ul className="absolute right-0 top-[15%] flex h-[58%] flex-col-reverse justify-between">
        {PARTS.map((p, i) => <PartLabel key={p.label} i={i} open={open}>{p.label}</PartLabel>)}
      </ul>
    </div>
  );
}
