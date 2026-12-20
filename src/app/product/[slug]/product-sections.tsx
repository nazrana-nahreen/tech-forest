'use client';
import { T, useT } from '@/components/lang';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, Camera, MessageCircleQuestion, Minus, Plus, Star, Video, X } from 'lucide-react';
import { submitReview, type FormState } from '@/app/actions/reviews';
import { askQuestion, type QState } from '@/app/actions/questions';
import { videoEmbed } from '@/lib/video';
import { cn, fmtDate } from '@/lib/utils';
import type { Faq, ProductVideo, SpecGroup } from '@/lib/db/schema';

type R = {
  id: number; rating: number; title: string | null; body: string; mediaType: string | null; mediaUrl: string | null;
  verified: boolean; createdAt: string; author: string; mine: boolean;
};
type Q = { id: number; name: string; question: string; answer: string | null; createdAt: string };
type Stats = { avg: number; count: number; dist: { star: number; count: number }[] };

/** Sticky section tabs that scroll to each block and follow the reader. */
export function SectionNav({ tabs }: { tabs: { id: string; label: string }[] }) {
  const [on, setOn] = useState(tabs[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (v) setOn(v.target.id);
    }, { rootMargin: '-140px 0px -55% 0px' });
    tabs.forEach((t) => { const el = document.getElementById(t.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [tabs]);
  return (
    <div className="sticky top-[60px] z-20 border-y-2 border-forest bg-gradient-to-r from-[#d5ddd1] to-paper">
      <div className="no-scrollbar mx-auto flex max-w-7xl gap-3 overflow-x-auto px-4 pb-2.5 pt-3 lg:px-6">
        {tabs.map((t) => <a key={t.id} href={`#${t.id}`} aria-current={on === t.id} className="tab"><T>{t.label}</T></a>)}
      </div>
    </div>
  );
}

export function SpecTable({ groups }: { groups: SpecGroup[] }) {
  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <div key={g.title} className="overflow-hidden ring-1 ring-ink/10">
          <p className="bg-sand px-4 py-2 text-sm font-semibold"><T>{g.title}</T></p>
          <dl>
            {g.rows.map((r, i) => (
              <div key={r.k + i} className="grid grid-cols-[minmax(120px,38%)_1fr] gap-4 border-t border-ink/10 px-4 py-2.5 text-[13px] odd:bg-cream">
                <dt className="font-semibold text-ink/70"><T>{r.k}</T></dt><dd className="whitespace-pre-line text-ink/75"><T>{r.v}</T></dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-bark/10 border-y border-bark/10">
      {items.map((f, i) => (
        <div key={f.q}>
          <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-4 text-left font-semibold">
            <span className="bangla"><T>{f.q}</T></span>
            {open === i ? <Minus className="size-4 shrink-0" /> : <Plus className="size-4 shrink-0" />}
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="bangla overflow-hidden pb-4 text-sm leading-relaxed text-bark/80">
                <T>{f.a}</T>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export function Questions({ productId, items, signedIn, slug }: { productId: number; items: Q[]; signedIn: boolean; slug: string }) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<QState, FormData>(askQuestion, null);
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="text-sm text-muted"><T>Have a question about this product? Get answers from our team.</T></p>
        {signedIn
          ? <button onClick={() => setOpen(!open)} className="btn btn-outline btn-sm text-forest">{open ? <X className="size-4" /> : <MessageCircleQuestion className="size-4" />} <T>Ask question</T></button>
          : <Link href={`/account/login?next=/product/${slug}%23questions`} className="btn btn-outline btn-sm text-forest"><T>Log in to ask</T></Link>}
      </div>
      <AnimatePresence>
        {open && !state?.ok && (
          <motion.form action={action} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-4 space-y-3 rounded-2xl bg-sand/50 p-4">
              <input type="hidden" name="productId" value={productId} />
              <textarea name="question" required minLength={8} maxLength={500} placeholder={tr("e.g. Does it support fast charging for Samsung?")} className="field !min-h-20" />
              {state?.error && <p role="alert" className="text-sm text-red-700"><T>{state.error}</T></p>}
              <button className="btn btn-forest btn-sm" disabled={pending}><T>{pending ? 'Sending…' : 'Submit question'}</T></button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      {state?.ok && <p role="status" className="mt-4 rounded-xl bg-forest/10 px-4 py-2.5 text-sm text-forest"><T>{state.message}</T></p>}
      <div className="mt-4 divide-y divide-bark/10">
        {items.length === 0 && <p className="py-6 text-center text-sm text-muted"><T>No questions yet. Be the first to ask!</T></p>}
        {items.map((q) => (
          <div key={q.id} className="py-4 text-sm">
            <p className="text-xs text-muted"><span className="font-semibold text-forest"><T>{q.name}</T></span> <T>on</T> <T>{fmtDate(q.createdAt)}</T></p>
            <p className="mt-2 flex gap-3 font-semibold"><span className="text-ember">Q:</span><T>{q.question}</T></p>
            <p className="mt-1 flex gap-3"><span className="font-semibold text-forest">A:</span><span className={q.answer ? '' : 'italic text-muted'}><T>{q.answer ?? 'Our team will answer soon.'}</T></span></p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Reviews({ productId, reviews, stats, signedIn, mine, slug, videos }: {
  productId: number; reviews: R[]; stats: Stats; signedIn: boolean; mine: { rating: number; title: string; body: string } | null; slug: string; videos: ProductVideo[];
}) {
  const [write, setWrite] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted"><T>Real reviews from customers who own it.</T></p>
          <p className="mt-2 flex items-center gap-2"><Stars value={stats.avg} big /> <b className="font-display text-2xl"><T>{stats.count ? stats.avg.toFixed(1) : '–'}</T></b> <span className="text-muted"><T>out of 5 ·</T> <T>{`${stats.count} review${stats.count === 1 ? '' : 's'}`}</T></span></p>
        </div>
        {signedIn
          ? <button onClick={() => setWrite(!write)} className="btn btn-outline btn-sm text-forest"><T>{mine ? 'Update your review' : 'Write a review'}</T></button>
          : <Link href={`/account/login?next=/product/${slug}%23reviews`} className="btn btn-outline btn-sm text-forest"><T>Log in to review</T></Link>}
      </div>
      {stats.count > 0 && (
        <div className="mt-5 grid max-w-md gap-1.5">
          {stats.dist.map((d) => (
            <div key={d.star} className="flex items-center gap-2 text-xs">
              <span className="w-8">{d.star} ★</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-sand"><span className="block h-full rounded-full bg-amber" style={{ width: `${(d.count / stats.count) * 100}%` }} /></span>
              <span className="w-6 text-right text-muted">{d.count}</span>
            </div>
          ))}
        </div>
      )}
      <AnimatePresence>{write && signedIn && <ReviewForm productId={productId} mine={mine} />}</AnimatePresence>
      <div className="mt-4 divide-y divide-bark/10">
        {reviews.length === 0 && <p className="py-6 text-center text-sm text-muted"><T>No reviews yet. Bought this from us? Share a quick review — photos and videos welcome.</T></p>}
        {reviews.map((r) => (
          <article key={r.id} className="py-5">
            <div className="flex flex-wrap items-center gap-2"><Stars value={r.rating} />{r.verified && <span className="chip bg-forest/10 text-forest"><BadgeCheck className="size-3.5" /> <T>Verified purchase</T></span>}</div>
            {r.title && <p className="mt-2 font-semibold"><T>{r.title}</T></p>}
            <p className="mt-1 text-sm leading-relaxed text-bark/85">{r.body}</p>
            {r.mediaUrl && <div className="mt-3 max-w-sm"><Media type={r.mediaType} url={r.mediaUrl} /></div>}
            <p className="mt-2 text-xs text-muted"><T>By</T> <span className="font-semibold text-forest"><T>{r.author}</T></span><T>{r.mine && ' (you)'}</T> <T>on</T> <T>{fmtDate(r.createdAt)}</T></p>
          </article>
        ))}
      </div>
      {videos.length > 0 && (
        <div className="mt-6">
          <h3 className="font-sans text-lg font-semibold"><T>Videos</T></h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {videos.map((v) => <figure key={v.url}><Media type="video" url={v.url} /><figcaption className="mt-1 text-sm font-semibold"><T>{v.title}</T></figcaption></figure>)}
          </div>
        </div>
      )}
    </div>
  );
}

function Stars({ value, big }: { value: number; big?: boolean }) {
  const tr = useT();
  return (
    <span className="flex" aria-label={tr(`${value.toFixed(1)} out of 5`)}>
      {[1, 2, 3, 4, 5].map((s) => <Star key={s} className={cn(big ? 'size-6' : 'size-4', s <= Math.round(value) ? 'fill-amber text-amber' : 'text-bark/25')} />)}
    </span>
  );
}

function Media({ type, url }: { type: string | null; url: string }) {
  const tr = useT();
  if (type === 'photo') return <img src={url} alt={tr("Customer photo")} className="aspect-video w-full rounded-xl object-cover" loading="lazy" />;
  const e = videoEmbed(url);
  if (!e) return null;
  return e.type === 'file'
    ? <video src={e.src} controls preload="metadata" className="aspect-video w-full rounded-xl bg-bark-deep" />
    : <iframe src={e.src} title="Video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full rounded-xl bg-bark-deep" />;
}

function ReviewForm({ productId, mine }: { productId: number; mine: { rating: number; title: string; body: string } | null }) {
  const tr = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(submitReview, null);
  const [rating, setRating] = useState(mine?.rating ?? 5);
  if (state?.ok) return <p role="status" className="mt-4 rounded-xl bg-forest/10 px-4 py-2.5 text-sm text-forest"><T>{state.message}</T></p>;
  return (
    <motion.form action={action} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="mt-4 space-y-3 rounded-2xl bg-sand/50 p-5">
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="rating" value={rating} />
        <div className="flex gap-1" role="radiogroup" aria-label={tr("Rating")}>
          {[1, 2, 3, 4, 5].map((s) => (
            <button type="button" key={s} role="radio" aria-checked={rating === s} aria-label={tr(`${s} star`)} onClick={() => setRating(s)}>
              <Star className={cn('size-7 transition', s <= rating ? 'fill-amber text-amber' : 'text-bark/25')} />
            </button>
          ))}
        </div>
        <input name="title" defaultValue={mine?.title} placeholder={tr("Title (optional)")} maxLength={80} className="field" />
        <textarea name="body" defaultValue={mine?.body} required minLength={10} maxLength={2000} placeholder={tr("How is it working for you?")} className="field" />
        <label className="label">
          <span className="flex items-center gap-1.5"><Camera className="size-4" /> <T>Photo or video (jpg, png, webp, mp4 · max 40 MB)</T></span>
          <input type="file" name="media" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" className="text-xs file:mr-3 file:rounded-full file:border-0 file:bg-paper file:px-3 file:py-1.5 file:font-semibold" />
        </label>
        <label className="label">
          <span className="flex items-center gap-1.5"><Video className="size-4" /> <T>…or a YouTube / Facebook video link</T></span>
          <input name="videoUrl" type="url" placeholder={tr("https://youtu.be/…")} className="field" />
        </label>
        {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert"><T>{state.error}</T></p>}
        <button className="btn btn-ember" disabled={pending}><T>{pending ? 'Posting…' : mine ? 'Update review' : 'Post review'}</T></button>
      </div>
    </motion.form>
  );
}
