import { cn } from '@/lib/utils';
export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-3xl font-bold text-forest">{title}</h1>{sub && <p className="text-sm text-muted">{sub}</p>}</div>
      {children}
    </div>
  );
}
const TONES: Record<string, string> = {
  pending: 'bg-amber/20 text-bark', submitted: 'bg-amber/20 text-bark', received: 'bg-amber/20 text-bark', unpaid: 'bg-amber/20 text-bark',
  confirmed: 'bg-forest/10 text-forest', reviewing: 'bg-forest/10 text-forest', diagnosing: 'bg-forest/10 text-forest', quoted: 'bg-ember/15 text-ember', 'awaiting-approval': 'bg-ember/15 text-ember',
  packed: 'bg-leaf/20 text-forest', repairing: 'bg-leaf/20 text-forest', 'in-progress': 'bg-leaf/20 text-forest', testing: 'bg-leaf/20 text-forest',
  shipped: 'bg-sky-100 text-sky-800', ready: 'bg-sky-100 text-sky-800',
  delivered: 'bg-forest text-cream', collected: 'bg-forest text-cream', paid: 'bg-forest text-cream',
  cancelled: 'bg-bark/15 text-bark', declined: 'bg-bark/15 text-bark', failed: 'bg-red-100 text-red-800',
};
export function Badge({ s }: { s: string }) {
  return <span className={cn('chip whitespace-nowrap capitalize', TONES[s] ?? 'bg-sand text-bark')}>{s.replace(/-/g, ' ')}</span>;
}
export const th = 'p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted';
export const td = 'p-3 align-top';
