/** Site languages. English text in the code is the key; Bangla lives in i18n-bn.ts. */
export type Lang = 'en' | 'bn';
export type Dict = Record<string, string>;
export const LANG_COOKIE = 'tf_lang';

type Pattern = { re: RegExp; out: string };
const patterns = new WeakMap<Dict, Pattern[]>();

/** Entries holding `{}` match any text in that place, e.g. "About {}". */
function patternsOf(dict: Dict) {
  let list = patterns.get(dict);
  if (!list) {
    list = Object.entries(dict).filter(([k]) => k.includes('{}')).map(([k, out]) => ({
      re: new RegExp('^' + k.split('{}').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'), out,
    }));
    patterns.set(dict, list);
  }
  return list;
}

const NUM = /\d[\d,.]*\d|\d/g;

/**
 * Translate one piece of text. Tried in order: the exact text, the text with its
 * numbers as `#`, a `{}` pattern, a "Label: value" line, then each part of an "A · B" line.
 * Text with no translation (names, codes, customer messages) comes back unchanged.
 */
export function translate(dict: Dict | null, text: string): string {
  if (!dict) return text;
  const key = text.replace(/\s+/g, ' ').trim();
  if (!key) return text;
  const own = (k: string) => (Object.prototype.hasOwnProperty.call(dict, k) ? dict[k] : undefined);
  const pad = (s: string) => text.match(/^\s*/)![0] + s + text.match(/\s*$/)![0];

  const exact = own(key);
  if (exact !== undefined) return pad(exact);

  const nums = key.match(NUM);
  if (nums) {
    const withNums = own(key.replace(NUM, '#'));
    if (withNums !== undefined) { let i = 0; return pad(withNums.replace(/#/g, () => nums[i++] ?? '')); }
  }
  for (const p of patternsOf(dict)) {
    const m = key.match(p.re);
    if (m) { let i = 1; return pad(p.out.replace(/\{\}/g, () => translate(dict, m[i++] ?? ''))); }
  }
  const pair = key.match(/^([^:]{2,30}): (.+)$/);
  if (pair && own(pair[1]) !== undefined) return pad(`${own(pair[1])}: ${translate(dict, pair[2])}`);
  if (key.includes(' · ')) return pad(key.split(' · ').map((s) => translate(dict, s)).join(' · '));
  return text;
}
