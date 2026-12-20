/** Plain-text formats the admin product form uses, with parse (server) and format (form defaults). */
import type { Faq, OptionGroup, SpecGroup, Swatch } from '@/lib/db/schema';

const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
const IMG = /^\/(uploads|images)\/[\w./-]+$/;

/* Spec groups:  "## Display" heading, then "Key: Value" rows */
export function parseSpecGroups(s: string): SpecGroup[] {
  const out: SpecGroup[] = [];
  for (const l of lines(s)) {
    if (l.startsWith('#')) { out.push({ title: l.replace(/^#+\s*/, '').slice(0, 60) || 'Specification', rows: [] }); continue; }
    const i = l.indexOf(':');
    if (i < 1) continue;
    if (!out.length) out.push({ title: 'Specification', rows: [] });
    out[out.length - 1].rows.push({ k: l.slice(0, i).trim().slice(0, 50), v: l.slice(i + 1).trim().slice(0, 300) });
  }
  return out.filter((g) => g.rows.length).slice(0, 12);
}
export const formatSpecGroups = (g: SpecGroup[]) => g.map((x) => [`## ${x.title}`, ...x.rows.map((r) => `${r.k}: ${r.v}`)].join('\n')).join('\n\n');

/* Colours:  "Black #111111 | +200 | /uploads/black.webp"  (price change and photo optional) */
export function parseColors(s: string): Swatch[] | string {
  const out: Swatch[] = [];
  for (const l of lines(s)) {
    const [head, ...rest] = l.split('|').map((x) => x.trim());
    const m = /^(.+?)\s+(#[0-9a-fA-F]{6})$/.exec(head);
    if (!m) return `Colour line “${l}” should look like “Black #111111 | +200 | /uploads/photo.webp”.`;
    const c: Swatch = { name: m[1].slice(0, 30), hex: m[2].toLowerCase() };
    for (const r of rest) {
      if (/^[+-]?\d+$/.test(r)) c.delta = Number(r);
      else if (IMG.test(r)) c.image = r;
      else if (r) return `Colour “${c.name}”: “${r}” is not a price change (+200) or an uploaded photo path.`;
    }
    out.push(c);
  }
  return out.slice(0, 16);
}
export const formatColors = (c: Swatch[]) => c.map((x) => [`${x.name} ${x.hex}`, x.delta ? (x.delta > 0 ? `+${x.delta}` : String(x.delta)) : '', x.image ?? ''].filter(Boolean).join(' | ')).join('\n');

/* Options:  "Applicable model: iPhone 15, iPhone 15 Pro (+100), Galaxy S24" */
export function parseOptions(s: string): OptionGroup[] | string {
  const out: OptionGroup[] = [];
  for (const l of lines(s)) {
    const i = l.indexOf(':');
    if (i < 1) return `Option line “${l}” should look like “Length: 1 m, 2 m (+150)”.`;
    const values = l.slice(i + 1).split(',').map((v) => v.trim()).filter(Boolean).map((v) => {
      const m = /^(.*?)\s*\(([+-]\d+)\)$/.exec(v);
      return m ? { label: m[1].slice(0, 60), delta: Number(m[2]) } : { label: v.slice(0, 60) };
    });
    if (values.length) out.push({ name: l.slice(0, i).trim().slice(0, 40), values: values.slice(0, 60) });
  }
  return out.slice(0, 4);
}
export const formatOptions = (o: OptionGroup[]) => o.map((g) => `${g.name}: ${g.values.map((v) => (v.delta ? `${v.label} (${v.delta > 0 ? '+' : ''}${v.delta})` : v.label)).join(', ')}`).join('\n');

/* FAQ:  "Q: question" then "A: answer" */
export function parseFaqs(s: string): Faq[] {
  const out: Faq[] = [];
  for (const l of lines(s)) {
    if (/^q[:.]/i.test(l)) out.push({ q: l.slice(2).trim().slice(0, 200), a: '' });
    else if (out.length) { const t = l.replace(/^a[:.]\s*/i, ''); const f = out[out.length - 1]; f.a = (f.a ? `${f.a} ${t}` : t).slice(0, 1000); }
  }
  return out.filter((f) => f.q && f.a).slice(0, 15);
}
export const formatFaqs = (f: Faq[]) => f.map((x) => `Q: ${x.q}\nA: ${x.a}`).join('\n\n');
