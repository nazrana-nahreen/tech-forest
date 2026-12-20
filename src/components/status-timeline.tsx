import { T } from '@/components/lang';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const label = (s: string) => s.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** Horizontal (desktop) / vertical (mobile) progress line for orders, repairs and projects. */
export function StatusTimeline({ flow, status, cancelledLabel = 'Cancelled' }: { flow: readonly string[]; status: string; cancelledLabel?: string }) {
  const stopped = !flow.includes(status);
  const at = stopped ? -1 : flow.indexOf(status);
  if (stopped) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-bark/5 p-4 text-bark">
        <span className="grid size-9 place-items-center rounded-full bg-bark text-cream"><X className="size-4" /></span>
        <b><T>{status === 'cancelled' || status === 'declined' ? cancelledLabel : label(status)}</T></b>
      </div>
    );
  }
  return (
    <ol className="grid gap-3 sm:flex sm:gap-0">
      {flow.map((s, i) => (
        <li key={s} className="relative flex items-center gap-3 sm:flex-1 sm:flex-col sm:text-center">
          {i > 0 && <span className={cn('absolute right-1/2 top-[18px] hidden h-[3px] w-full sm:block', i <= at ? 'bg-forest' : 'bg-sand')} />}
          <span className={cn('relative z-10 grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ring-4 ring-paper',
            i < at ? 'bg-forest text-cream' : i === at ? 'bg-ember text-white' : 'bg-sand text-muted')}>
            {i < at ? <Check className="size-4" /> : i + 1}
          </span>
          <span className={cn('text-[13px] font-medium', i === at ? 'text-ember' : i < at ? 'text-forest' : 'text-muted')}><T>{label(s)}</T></span>
        </li>
      ))}
    </ol>
  );
}
export const statusLabel = label;
