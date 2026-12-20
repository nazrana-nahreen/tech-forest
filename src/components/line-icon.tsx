// Line-art icons in the same outline style as the Tech Forest logo (64×64, stroke only).
const P: Record<string, string> = {
  phone: '<rect x="18" y="5" width="28" height="54" rx="6"/><rect x="22" y="10" width="10" height="10" rx="2.5"/><circle cx="27" cy="15" r="2"/><path d="M29 54h6"/>',
  laptop: '<rect x="12" y="13" width="40" height="27" rx="3"/><path d="M5 44h54l-4 7H9z"/><path d="M28 47.5h8"/>',
  desktop: '<rect x="8" y="10" width="40" height="28" rx="3"/><path d="M22 38v8M34 38v8M16 46h24"/><rect x="50" y="14" width="8" height="34" rx="2"/><circle cx="54" cy="20" r="1.5"/>',
  headphones: '<path d="M12 40v-8a20 20 0 0 1 40 0v8"/><rect x="8" y="37" width="11" height="18" rx="4"/><rect x="45" y="37" width="11" height="18" rx="4"/>',
  earbuds: '<rect x="14" y="32" width="36" height="22" rx="10"/><path d="M14 39h36"/><circle cx="32" cy="45" r="1.4"/><path d="M22 30c-4 0-7-3-7-7s3-7 7-7c3 0 5 2 5 5v14"/><path d="M42 30c4 0 7-3 7-7s-3-7-7-7c-3 0-5 2-5 5v14"/>',
  speaker: '<rect x="16" y="8" width="32" height="48" rx="9"/><circle cx="32" cy="36" r="10"/><circle cx="32" cy="36" r="3.5"/><circle cx="32" cy="18" r="3.5"/>',
  watch: '<path d="M24 18l2-12h12l2 12M24 46l2 12h12l2-12"/><rect x="17" y="17" width="30" height="30" rx="9"/><path d="M32 25v7l5 3"/>',
  charger: '<rect x="15" y="22" width="34" height="32" rx="6"/><path d="M26 22V9M38 22V9M24 9h4M36 9h4"/><rect x="27" y="42" width="10" height="4" rx="1.5"/>',
  powerbank: '<rect x="13" y="10" width="38" height="46" rx="7"/><path d="M34 19l-8 14h8l-4 12 10-16h-8l4-10z"/>',
  cable: '<path d="M14 40c-6-8 0-20 12-20s20 6 20 16-10 14-18 10-6-12 2-12 10 6 6 10"/><path d="M46 36c4 0 8 3 8 8v8"/><rect x="50" y="52" width="8" height="8" rx="2"/><path d="M14 40l-4 6"/><rect x="5" y="46" width="8" height="10" rx="2"/>',
  lamp: '<path d="M18 58h28"/><path d="M32 58V40"/><path d="M32 40L22 24"/><path d="M14 26l16-14 8 10-16 14z"/><path d="M24 34l-6 8" opacity=".5"/><circle cx="32" cy="40" r="2.5"/>',
  case: '<rect x="15" y="4" width="34" height="56" rx="8"/><rect x="21" y="11" width="12" height="13" rx="3.5"/><circle cx="25" cy="15.5" r="1.6"/><circle cx="29" cy="20" r="1.6"/>',
  keyboard: '<rect x="5" y="20" width="54" height="26" rx="4"/><path d="M11 27h4M19 27h4M27 27h4M35 27h4M43 27h4M51 27h2M11 33h4M19 33h4M27 33h4M35 33h4M43 33h8M18 39h28"/>',
  mouse: '<rect x="20" y="8" width="24" height="44" rx="12"/><path d="M32 8v14M20 22h24"/>',
  board: '<rect x="8" y="12" width="48" height="40" rx="4"/><rect x="16" y="20" width="14" height="14" rx="2"/><path d="M30 27h10v12h8M23 34v10h10M38 12v-4M44 12v-4M50 12v-4"/><circle cx="40" cy="27" r="2"/><circle cx="48" cy="39" r="2"/>',
  drone: '<circle cx="14" cy="14" r="8"/><circle cx="50" cy="14" r="8"/><circle cx="14" cy="50" r="8"/><circle cx="50" cy="50" r="8"/><path d="M20 20l7 7M44 20l-7 7M20 44l7-7M44 44l-7-7"/><rect x="26" y="26" width="12" height="12" rx="3"/>',
  robot: '<rect x="16" y="18" width="32" height="26" rx="6"/><circle cx="26" cy="30" r="3"/><circle cx="38" cy="30" r="3"/><path d="M27 38h10M32 18V10M8 28v8M56 28v8M24 44v10M40 44v10"/><circle cx="32" cy="8" r="2"/>',
  flask: '<path d="M24 6h16M27 6v18L12 52a4 4 0 0 0 4 6h32a4 4 0 0 0 4-6L37 24V6"/><path d="M18 42h28"/><circle cx="28" cy="49" r="2"/><circle cx="37" cy="46" r="1.5"/>',
  wifi: '<path d="M8 26a34 34 0 0 1 48 0M16 34a22 22 0 0 1 32 0M24 42a10 10 0 0 1 16 0"/><circle cx="32" cy="50" r="3"/>',
  code: '<rect x="6" y="10" width="52" height="44" rx="5"/><path d="M6 20h52M24 32l-6 6 6 6M40 32l6 6-6 6M35 30l-6 16"/>',
  screen: '<rect x="18" y="5" width="28" height="54" rx="6"/><path d="M30 14l-3 9 6 4-4 9 6 5-3 8"/>',
  battery: '<rect x="10" y="20" width="40" height="24" rx="5"/><path d="M50 27h4v10h-4"/><path d="M33 24l-7 9h7l-4 8"/>',
  port: '<rect x="12" y="20" width="40" height="24" rx="12"/><rect x="22" y="28" width="20" height="8" rx="4"/><path d="M32 6v8M24 9l2 6M40 9l-2 6"/>',
  water: '<path d="M32 6c9 12 16 21 16 30a16 16 0 0 1-32 0c0-9 7-18 16-30z"/><path d="M24 38a8 8 0 0 0 8 8"/>',
  camera: '<rect x="8" y="18" width="48" height="34" rx="7"/><path d="M22 18l4-7h12l4 7"/><circle cx="32" cy="35" r="10"/><circle cx="32" cy="35" r="4"/>',
  chip: '<rect x="18" y="18" width="28" height="28" rx="4"/><rect x="25" y="25" width="14" height="14" rx="2"/><path d="M24 18v-8M32 18v-8M40 18v-8M24 46v8M32 46v8M40 46v8M18 24h-8M18 32h-8M18 40h-8M46 24h8M46 32h8M46 40h8"/>',
  fan: '<circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="4"/><path d="M32 28c-2-8 2-14 8-14 0 8-4 12-8 14zM36 32c8-2 14 2 14 8-8 0-12-4-14-8zM32 36c2 8-2 14-8 14 0-8 4-12 8-14zM28 32c-8 2-14-2-14-8 8 0 12 4 14 8z"/>',
  wrench: '<path d="M40 8a12 12 0 0 0-11 16L9 44a5 5 0 0 0 7 7l20-20A12 12 0 0 0 52 20l-7 7-7-2-2-7 7-7a12 12 0 0 0-3-3z"/>',
  multimeter: '<rect x="14" y="6" width="36" height="52" rx="6"/><rect x="19" y="11" width="26" height="15" rx="2"/><path d="M23 22a10 10 0 0 1 18 0M32 22l4-6"/><circle cx="32" cy="38" r="7"/><circle cx="23" cy="51" r="2"/><circle cx="32" cy="51" r="2"/><circle cx="41" cy="51" r="2"/>',
  bolt: '<path d="M36 6L16 36h14l-4 22 22-32H34z"/>',
  shield: '<path d="M32 6l20 7v15c0 14-9 25-20 30C21 53 12 42 12 28V13z"/><path d="M24 32l6 6 11-12"/>',
  leaf: '<path d="M14 50C14 26 30 12 52 12c0 22-14 38-38 38z"/><path d="M14 50L38 26"/>',
  truck: '<path d="M6 16h32v26H6zM38 26h11l7 9v7H38z"/><circle cx="16" cy="46" r="5"/><circle cx="46" cy="46" r="5"/>',
  store: '<path d="M8 24l4-14h40l4 14"/><path d="M8 24c0 4 3 7 8 7s8-3 8-7c0 4 3 7 8 7s8-3 8-7c0 4 3 7 8 7s8-3 8-7"/><path d="M12 31v23h40V31M26 54V40h12v14"/>',
  grad: '<path d="M4 24l28-12 28 12-28 12z"/><path d="M14 29v13c6 6 30 6 36 0V29M56 26v16"/>',
  box: '<path d="M8 20l24-12 24 12v24L32 56 8 44z"/><path d="M8 20l24 12 24-12M32 32v24"/>',
};

export const ICON_NAMES = Object.keys(P);

export function LineIcon({ name, className = '', strokeWidth = 1.7 }: { name: string; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: P[name] || P.box }}
    />
  );
}
