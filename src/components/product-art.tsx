'use client';
/* Original, unbranded product drawings. Used for categories and for products that have no photo yet.
   Every drawing fills a 300 x 300 square and stands on y = 282, so they line up on a shelf. */
import { useId, type ReactNode } from 'react';
import { LineIcon } from './line-icon';

const GROUND = 282;

function mix(hex: string, to: number, amount: number) {
  const n = parseInt(hex.replace('#', '').slice(0, 6).padEnd(6, '0'), 16);
  return '#' + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - amount) + to * amount).toString(16).padStart(2, '0')).join('');
}

/** g = id prefix, c/l/d = colour, lighter, darker */
type Paint = { g: string; c: string; l: string; d: string };
const ART: Record<string, (p: Paint) => ReactNode> = {
  headphones: ({ g }) => {
    const cup = (
      <g>
        <rect x="76" y="158" width="26" height="96" rx="13" fill="#191b1a" />
        <rect x="30" y="148" width="58" height="118" rx="29" fill={`url(#${g}c)`} />
        <rect x="37" y="160" width="9" height="92" rx="4.5" fill="#fff" opacity=".28" />
        <ellipse cx="62" cy="207" rx="13" ry="31" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="2" />
      </g>
    );
    return (
      <>
        <path d="M60 152C52 66 92 22 150 22s98 44 90 130" fill="none" stroke={`url(#${g}m)`} strokeWidth="9" strokeLinecap="round" />
        <path d="M70 98C83 48 112 26 150 26s67 22 80 72" fill="none" stroke={`url(#${g}c)`} strokeWidth="25" strokeLinecap="round" />
        <path d="M82 98C93 58 118 40 150 40s57 18 68 58" fill="none" stroke="#191b1a" strokeWidth="9" strokeLinecap="round" />
        {cup}<g transform="translate(300 0) scale(-1 1)">{cup}</g>
      </>
    );
  },
  earbuds: ({ g }) => {
    const bud = (
      <g>
        <rect x="104" y="62" width="19" height="92" rx="9.5" fill={`url(#${g}c)`} />
        <ellipse cx="103" cy="68" rx="27" ry="24" fill={`url(#${g}c)`} />
        <ellipse cx="80" cy="75" rx="11" ry="14" fill="#191b1a" transform="rotate(-16 80 75)" />
        <ellipse cx="108" cy="56" rx="10" ry="5" fill="#fff" opacity=".45" />
      </g>
    );
    return (
      <>
        <rect x="52" y="72" width="196" height="112" rx="48" fill={`url(#${g}c)`} />
        <rect x="62" y="82" width="176" height="98" rx="40" fill="#191b1a" opacity=".82" />
        {bud}<g transform="translate(300 0) scale(-1 1)">{bud}</g>
        <path d="M44 166h212v40c0 46-30 76-72 76h-68c-42 0-72-30-72-76z" fill={`url(#${g}v)`} />
        <path d="M44 167h212" stroke="#fff" strokeOpacity=".55" strokeWidth="3" />
        <path d="M62 192c1 32 12 54 32 66" stroke="#fff" strokeOpacity=".4" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="150" cy="212" r="4.5" fill="#7be08a" />
      </>
    );
  },
  speaker: ({ g, d }) => {
    const body = 'M78 58v194c0 17 32 30 72 30s72-13 72-30V58z';
    return (
      <>
        <path d={body} fill={`url(#${g}h)`} /><path d={body} fill={`url(#${g}w)`} />
        <path d="M78 240v12c0 17 32 30 72 30s72-13 72-30v-12c0 17-32 30-72 30s-72-13-72-30z" fill="#191b1a" />
        <ellipse cx="150" cy="58" rx="72" ry="24" fill="#191b1a" />
        <ellipse cx="150" cy="58" rx="57" ry="17" fill="none" stroke="#ffc777" strokeWidth="4" />
        <path d="M141 58h18M150 52v12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <rect x="127" y="146" width="46" height="20" rx="4" fill={d} /><path d="M135 156h30" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
        <path d="M222 92c22 2 26 18 24 40-1 18-8 28-24 30" fill="none" stroke="#191b1a" strokeWidth="7" strokeLinecap="round" />
      </>
    );
  },
  watch: ({ g, l }) => (
    <>
      <path d="M112 92l8-66q1-10 11-10h38q10 0 11 10l8 66zM112 206l8 66q1 10 11 10h38q10 0 11-10l8-66z" fill={`url(#${g}h)`} />
      {[238, 252, 266].map((y) => <circle key={y} cx="150" cy={y} r="3" fill="#000" opacity=".45" />)}
      <rect x="225" y="138" width="11" height="22" rx="4" fill={`url(#${g}m)`} />
      <circle cx="150" cy="149" r="79" fill={`url(#${g}m)`} /><circle cx="150" cy="149" r="70" fill="#0b0d0c" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? 'M150 88v5' : 'M150 87v9'} stroke="#fff" strokeOpacity=".8" strokeWidth={i % 3 ? 1.6 : 3} strokeLinecap="round" transform={`rotate(${i * 30} 150 149)`} />)}
      <circle cx="150" cy="149" r="46" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="7" />
      <path d="M150 103a46 46 0 1 1-43 62" fill="none" stroke="#f08a3c" strokeWidth="7" strokeLinecap="round" />
      <path d="M150 149l-22-18M150 149l30-25" stroke={l} strokeWidth="5" strokeLinecap="round" /><circle cx="150" cy="149" r="5" fill="#f08a3c" />
      <path d="M100 116a62 62 0 0 1 40-28" stroke="#fff" strokeOpacity=".22" strokeWidth="7" strokeLinecap="round" fill="none" />
    </>
  ),
  charger: ({ g }) => (
    <>
      {[108, 166].map((x) => <rect key={x} x={x} y="34" width="15" height="54" rx="6" fill={`url(#${g}m)`} />)}
      <rect x="62" y="78" width="176" height="204" rx="34" fill={`url(#${g}c)`} />
      <rect x="76" y="106" width="9" height="148" rx="4.5" fill="#fff" opacity=".4" />
      {[148, 182, 216].map((y, i) => <rect key={y} x="126" y={y} width="48" height={i === 2 ? 22 : 16} rx={i === 2 ? 4 : 8} fill="#191b1a" />)}
      <rect x="134" y="222" width="32" height="6" rx="2" fill="#e8692a" />
      <circle cx="208" cy="120" r="4" fill="#7be08a" />
    </>
  ),
  powerbank: ({ g }) => (
    <>
      <rect x="84" y="26" width="132" height="256" rx="22" fill={`url(#${g}c)`} />
      <rect x="93" y="46" width="8" height="216" rx="4" fill="#fff" opacity=".28" />
      <rect x="110" y="32" width="30" height="9" rx="4.5" fill="#191b1a" /><rect x="160" y="32" width="30" height="9" rx="2.5" fill="#191b1a" />
      <rect x="120" y="66" width="62" height="36" rx="7" fill="#0e1210" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={128 + i * 12} y="76" width="8" height="16" rx="2" fill={i < 3 ? '#7be08a' : '#f0a53c'} />)}
      <path d="M156 150l-27 43h19l-6 32 28-45h-18z" fill="#fff" opacity=".88" />
    </>
  ),
  magbank: ({ g, d }) => (
    <>
      <rect x="84" y="50" width="132" height="232" rx="26" fill={`url(#${g}c)`} />
      <rect x="93" y="76" width="8" height="180" rx="4" fill="#fff" opacity=".26" />
      <circle cx="150" cy="138" r="46" fill="none" stroke={d} strokeWidth="11" /><circle cx="150" cy="138" r="46" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" />
      <rect x="145" y="196" width="10" height="26" rx="5" fill={d} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={132 + i * 12} cy="260" r="3" fill="#fff" />)}
    </>
  ),
  cable: ({ g, c, d }) => {
    const plug = (x: number, y: number, r: number) => (
      <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x="-9" y="-30" width="18" height="24" rx="5" fill={`url(#${g}m)`} /><rect x="-15" y="-10" width="30" height="56" rx="8" fill="#23272a" />
        <rect x="-11" y="-4" width="4" height="42" rx="2" fill="#fff" opacity=".25" /><rect x="-6" y="8" width="12" height="20" rx="4" fill="none" stroke="#f08a3c" strokeWidth="2.5" />
        <path d="M-8 46h16l-3 22H-5z" fill="#3a4043" />
      </g>
    );
    const path = 'M92 118v34c0 92 116 92 116 0v-34';
    const coil = [0, 1, 2].map((i) => <ellipse key={i} cx="150" cy={226 + i * 13} rx={88 - i * 6} ry="27" fill="none" stroke={i % 2 ? d : c} strokeWidth="12" />);
    return (
      <>
        {coil}
        <path d={path} fill="none" stroke={d} strokeWidth="13" strokeLinecap="round" /><path d={path} fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />
        <path d={path} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="9" strokeDasharray="2 6" />
        {plug(92, 62, 0)}{plug(208, 62, 0)}
      </>
    );
  },
  lamp: ({ g }) => (
    <>
      <path d="M120 118L52 262h176z" fill={`url(#${g}b)`} />
      <ellipse cx="192" cy="270" rx="52" ry="12" fill={`url(#${g}c)`} /><ellipse cx="192" cy="266" rx="52" ry="11" fill={`url(#${g}h)`} />
      <path d="M192 264L218 152 122 70" fill="none" stroke={`url(#${g}m)`} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="218" cy="152" r="11" fill="#23272a" /><circle cx="192" cy="262" r="8" fill="#23272a" />
      <g transform="rotate(-28 122 78)"><path d="M98 54h48l26 54H72z" fill={`url(#${g}h)`} /><rect x="108" y="36" width="28" height="22" rx="7" fill="#23272a" /><ellipse cx="122" cy="108" rx="50" ry="8" fill="#ffe3a3" /></g>
    </>
  ),
  cliplamp: ({ g }) => (
    <>
      <path d="M86 104l-32 150h152z" fill={`url(#${g}b)`} />
      <path d="M214 234c34-74 8-158-62-154" fill="none" stroke="#23272a" strokeWidth="9" strokeLinecap="round" />
      <rect x="54" y="64" width="112" height="28" rx="14" fill={`url(#${g}c)`} /><rect x="66" y="88" width="88" height="7" rx="3.5" fill="#ffe3a3" />
      <path d="M184 226h62v20h-62zM190 250h56v32h-56z" fill={`url(#${g}c)`} /><circle cx="196" cy="248" r="8" fill="#23272a" />
    </>
  ),
  case: ({ g, d }) => (
    <>
      <rect x="84" y="18" width="132" height="264" rx="28" fill={`url(#${g}c)`} /><rect x="90" y="24" width="120" height="252" rx="23" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="2" />
      <rect x="84" y="18" width="132" height="264" rx="28" fill={`url(#${g}w)`} />
      <rect x="98" y="32" width="60" height="78" rx="19" fill={d} /><rect x="103" y="37" width="50" height="68" rx="15" fill="#0e1210" />
      {[55, 87].map((y) => <g key={y}><circle cx="121" cy={y} r="11" fill="#2b3033" /><circle cx="121" cy={y} r="5" fill="#5a7f99" /></g>)}<circle cx="142" cy="71" r="4" fill="#ffe9bd" />
      <rect x="216" y="90" width="4" height="34" rx="2" fill={d} />
    </>
  ),
  glass: ({ g }) => (
    <>
      <g transform="rotate(-9 130 160)"><rect x="66" y="26" width="128" height="250" rx="24" fill="#1c2124" /><rect x="72" y="32" width="116" height="238" rx="19" fill={`url(#${g}v)`} /></g>
      <g transform="rotate(7 180 160)"><rect x="112" y="22" width="128" height="250" rx="24" fill="#dff0ee" fillOpacity=".55" stroke="#8fb5b0" strokeWidth="3" />
        <path d="M130 34h44L122 158V50q0-12 8-16z" fill="#fff" opacity=".65" /><path d="M234 130v112q0 20-16 22z" fill="#fff" opacity=".5" /><rect x="158" y="34" width="36" height="5" rx="2.5" fill="#8fb5b0" /></g>
    </>
  ),
  keyboard: ({ g, l }) => (
    <g transform="translate(0 46)">
      <path d="M36 88h228l26 132q2 16-14 16H24q-16 0-14-16z" fill={`url(#${g}v)`} /><path d="M46 98h208l22 112H24z" fill="#000" opacity=".38" />
      {[0, 1, 2, 3].map((r) => {
        const y = 103 + r * 26, half = 98 + r * 9, n = 11, w = (half * 2) / n;
        return Array.from({ length: n }, (_, i) => (r === 3 && i > 2 && i < 8 ? null : <rect key={`${r}${i}`} x={150 - half + i * w + 1.5} y={y} width={w - 3} height="20" rx="4" fill={(r === 0 && i === 0) || (r === 2 && i === 10) ? '#e8692a' : l} />));
      })}
      <rect x="80" y="181" width="92" height="20" rx="4" fill={l} />
      <path d="M10 222q0 14 14 14h252q16 0 14-16" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="5" />
    </g>
  ),
  mouse: ({ g }) => (
    <>
      <rect x="84" y="60" width="132" height="222" rx="66" fill={`url(#${g}h)`} /><path d="M150 60v82M86 146c38 12 90 12 128 0" stroke="#000" strokeOpacity=".28" strokeWidth="3" fill="none" />
      <rect x="140" y="84" width="20" height="46" rx="10" fill="#191b1a" /><rect x="145" y="92" width="10" height="20" rx="5" fill="#e8692a" />
      <path d="M100 124c2-24 12-38 26-46" stroke="#fff" strokeOpacity=".4" strokeWidth="7" strokeLinecap="round" fill="none" /><rect x="80" y="176" width="8" height="44" rx="4" fill="#191b1a" />
    </>
  ),
  board: ({ g }) => (
    <>
      <rect x="34" y="72" width="232" height="178" rx="12" fill="#176a6d" /><rect x="34" y="72" width="232" height="178" rx="12" fill={`url(#${g}s)`} />
      <path d="M96 128h44v44M196 132h26v42M124 214v-28h50M66 168h44" stroke="#7fc6bf" strokeWidth="3" fill="none" />
      <rect x="20" y="96" width="62" height="48" rx="4" fill={`url(#${g}m)`} /><rect x="22" y="190" width="54" height="38" rx="4" fill="#191b1a" />
      <rect x="134" y="160" width="92" height="30" rx="4" fill="#191b1a" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${141 + i * 10} 154v6M${141 + i * 10} 190v6`} stroke="#d6d3c8" strokeWidth="3" />)}
      <rect x="112" y="78" width="146" height="14" rx="2" fill="#191b1a" /><rect x="138" y="230" width="120" height="14" rx="2" fill="#191b1a" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={120 + i * 11.8} cy="85" r="2.4" fill="#e2b15c" />)}{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={146 + i * 11.6} cy="237" r="2.4" fill="#e2b15c" />)}
      <circle cx="106" cy="112" r="9" fill="#d6d3c8" /><circle cx="106" cy="112" r="5" fill="#b4532a" /><circle cx="236" cy="120" r="5" fill="#7be08a" />
      <path d="M150 85c-6-60 60-66 66-20M162 85c8-40 74-40 70 10" fill="none" stroke="#e8692a" strokeWidth="5" strokeLinecap="round" /><path d="M186 85c0-34 52-50 74-22" fill="none" stroke="#f0b13c" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  chip: ({ g }) => (
    <>
      <rect x="78" y="40" width="144" height="242" rx="10" fill="#22282b" /><rect x="78" y="40" width="144" height="242" rx="10" fill={`url(#${g}s)`} />
      <path d="M96 50h108M96 50v22h14V58h14v14h14V58h14v14h14V58h14v14h24" stroke="#e2b15c" strokeWidth="4" fill="none" />
      <rect x="100" y="84" width="100" height="84" rx="5" fill={`url(#${g}m)`} /><path d="M116 108h68M116 122h46" stroke="#6b716f" strokeWidth="4" strokeLinecap="round" />
      {Array.from({ length: 12 }, (_, i) => <g key={i}><circle cx="87" cy={92 + i * 15.5} r="3" fill="#e2b15c" /><circle cx="213" cy={92 + i * 15.5} r="3" fill="#e2b15c" /></g>)}
      <rect x="112" y="190" width="32" height="32" rx="3" fill="#0b0d0c" /><circle cx="172" cy="206" r="9" fill="#d6d3c8" /><circle cx="172" cy="206" r="5" fill="#e8692a" /><rect x="130" y="256" width="40" height="26" rx="5" fill={`url(#${g}m)`} />
    </>
  ),
  drone: ({ g }) => (
    <>
      <path d="M62 110L238 230M238 110L62 230" stroke="#23272a" strokeWidth="15" strokeLinecap="round" /><path d="M62 110L238 230M238 110L62 230" stroke="#fff" strokeOpacity=".14" strokeWidth="4" strokeLinecap="round" />
      {[[62, 110], [238, 110], [62, 230], [238, 230]].map(([x, y]) => <g key={`${x}${y}`}><rect x={x - 11} y={y - 24} width="22" height="30" rx="5" fill={`url(#${g}c)`} /><ellipse cx={x} cy={y - 28} rx="54" ry="8" fill="#23272a" opacity=".28" /><ellipse cx={x} cy={y - 28} rx="54" ry="8" fill="none" stroke="#23272a" strokeOpacity=".45" strokeWidth="1.5" /><circle cx={x} cy={y - 28} r="5" fill="#e8692a" /></g>)}
      <rect x="112" y="132" width="76" height="76" rx="17" fill={`url(#${g}c)`} /><rect x="124" y="120" width="52" height="22" rx="6" fill="#191b1a" /><circle cx="150" cy="178" r="17" fill="#0b0d0c" /><circle cx="150" cy="178" r="8" fill="#5a7f99" />
    </>
  ),
  fan: ({ g, d }) => (
    <>
      <path d="M104 244h92l16 38H88z" fill={d} /><rect x="60" y="28" width="180" height="228" rx="74" fill={`url(#${g}c)`} /><rect x="76" y="44" width="148" height="196" rx="62" fill="#191b1a" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M84 ${64 + i * 15.6}h132`} stroke="#4a5156" strokeWidth="4" strokeLinecap="round" />)}
      <g stroke="#f08a3c" strokeWidth="5" strokeLinecap="round"><path d="M150 108v68M120 124l60 36M180 124l-60 36" /></g><circle cx="150" cy="142" r="13" fill={`url(#${g}c)`} />
      <path d="M72 108c0-38 18-58 40-66" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
};

/** A category icon covers several kinds of product, so the name decides between them. */
function pick(icon: string, name = '') {
  const n = name.toLowerCase();
  if (/mouse/.test(n) && !/keyboard/.test(n)) return 'mouse';
  if (/glass/.test(n) && icon === 'case' && !/cases/.test(n)) return 'glass';
  if (/mag/.test(n) && icon === 'powerbank') return 'magbank';
  if (/clip/.test(n) && icon === 'lamp') return 'cliplamp';
  if (/drone/.test(n)) return 'drone';
  if (/esp32|wi-fi dev/.test(n)) return 'chip';
  if (icon === 'chip') return 'fan'; // the shop's gadgets & home shelf
  return icon;
}

export function ProductArt({ icon, name, hex = '#2f3a36', className, shadow = true }: { icon: string | null | undefined; name?: string; hex?: string; className?: string; shadow?: boolean }) {
  const g = 'a' + useId().replace(/[^a-z0-9]/gi, '');
  const key = pick(icon || 'box', name);
  const draw = ART[key];
  if (!draw) return <span className={className}><LineIcon name={key} className="m-auto size-2/3 text-forest" strokeWidth={1.2} /></span>;
  const l = mix(hex, 255, 0.38), d = mix(hex, 0, 0.42);
  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${g}c`} x1="0" x2="1" y1="0" y2=".7"><stop offset="0" stopColor={l} /><stop offset=".45" stopColor={hex} /><stop offset="1" stopColor={d} /></linearGradient>
        <linearGradient id={`${g}v`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={l} /><stop offset=".5" stopColor={hex} /><stop offset="1" stopColor={d} /></linearGradient>
        <linearGradient id={`${g}h`} x1="0" x2="1"><stop offset="0" stopColor={d} /><stop offset=".3" stopColor={l} /><stop offset=".62" stopColor={hex} /><stop offset="1" stopColor={d} /></linearGradient>
        <linearGradient id={`${g}m`} x1="0" x2="1" y2=".4"><stop offset="0" stopColor="#f2f3f1" /><stop offset=".5" stopColor="#8d9391" /><stop offset="1" stopColor="#d4d7d5" /></linearGradient>
        <linearGradient id={`${g}s`} x1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" /></linearGradient>
        <linearGradient id={`${g}b`} x1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd98a" stopOpacity=".6" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
        <pattern id={`${g}w`} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3l3-3 3 3-3 3z" fill="#000" opacity=".16" /></pattern>
        <radialGradient id={`${g}o`}><stop offset="0" stopColor="#1d2b21" stopOpacity=".42" /><stop offset="1" stopColor="#1d2b21" stopOpacity="0" /></radialGradient>
      </defs>
      {shadow && <ellipse cx="150" cy={GROUND} rx="128" ry="13" fill={`url(#${g}o)`} />}
      {draw({ g, c: hex, l, d })}
    </svg>
  );
}
