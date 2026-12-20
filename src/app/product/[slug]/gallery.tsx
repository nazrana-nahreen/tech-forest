'use client';
import { T, useT } from '@/components/lang';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { ProductArt } from '@/components/product-art';
import { cn } from '@/lib/utils';

/** Main photo with hover zoom, angle thumbnails and a full-screen lightbox (keyboard + swipe). */
export function Gallery({ images, name, icon, hex, active, onActive, badges }: {
  images: string[]; name: string; icon: string; hex?: string; active: number; onActive: (i: number) => void; badges?: React.ReactNode;
}) {
  const tr = useT();
  const [box, setBox] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const n = images.length;
  const go = (d: number) => onActive((active + d + n) % n);

  useEffect(() => {
    if (!box) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBox(false);
      if (e.key === 'ArrowRight') onActive((active + 1) % n);
      if (e.key === 'ArrowLeft') onActive((active - 1 + n) % n);
    };
    document.body.style.overflow = 'hidden';
    addEventListener('keydown', onKey);
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [box, active, n, onActive]);

  if (!n) {
    return (
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-white ring-1 ring-forest/10">
        <ProductArt icon={icon} name={name} hex={hex} className="size-[78%]" />
        <div className="absolute left-4 top-4 flex flex-col gap-1.5">{badges}</div>
        <p className="absolute bottom-4 text-xs text-muted"><T>Photos coming soon</T></p>
      </div>
    );
  }
  return (
    <div>
      <div
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl bg-white ring-1 ring-bark/10"
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onPointerLeave={() => setZoom(null)}
        onClick={() => setBox(true)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.img key={images[active]} src={images[active]} alt={tr(`${name} — photo ${active + 1}`)}
            initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="size-full object-contain transition-transform duration-200"
            style={zoom ? { transform: 'scale(1.9)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
        </AnimatePresence>
        <div className="absolute left-4 top-4 flex flex-col gap-1.5">{badges}</div>
        <button onClick={(e) => { e.stopPropagation(); setBox(true); }} aria-label={tr("Open full screen")}
          className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-paper/95 shadow ring-1 ring-bark/10 transition hover:scale-110">
          <Expand className="size-5" />
        </button>
        {n > 1 && (
          <>
            <button onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label={tr("Previous photo")} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 opacity-0 shadow transition group-hover:opacity-100 max-md:opacity-100"><ChevronLeft className="size-5" /></button>
            <button onClick={(e) => { e.stopPropagation(); go(1); }} aria-label={tr("Next photo")} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 opacity-0 shadow transition group-hover:opacity-100 max-md:opacity-100"><ChevronRight className="size-5" /></button>
            <span className="absolute bottom-4 right-4 rounded-full bg-bark-deep/70 px-2.5 py-1 text-[11px] font-semibold text-cream">{active + 1} / {n}</span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button key={src} onClick={() => onActive(i)} aria-label={tr(`Photo ${i + 1}`)} aria-current={i === active}
              className={cn('size-20 shrink-0 overflow-hidden rounded-2xl bg-white ring-2 transition', i === active ? 'ring-ember' : 'ring-bark/10 opacity-70 hover:opacity-100')}>
              <img src={src} alt="" className="size-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {box && (
          <motion.div role="dialog" aria-label={tr(`${name} photos`)} className="fixed inset-0 z-[80] flex flex-col bg-black/90 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBox(false)}>
            <div className="flex items-center justify-between px-5 py-4 text-cream" onClick={(e) => e.stopPropagation()}>
              <p className="truncate text-sm font-semibold"><T>{name}</T></p>
              <span className="flex items-center gap-4 text-sm"><span>{active + 1} <T>of</T> {n}</span>
                <button onClick={() => setBox(false)} aria-label={tr("Close")} className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="size-5" /></button>
              </span>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4 pb-4" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.img key={active} src={images[active]} alt={tr(`${name} — photo ${active + 1}`)}
                  drag={n > 1 ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6}
                  onDragEnd={(_, info) => { if (info.offset.x < -80) go(1); else if (info.offset.x > 80) go(-1); }}
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                  className="max-h-[78vh] max-w-full cursor-grab rounded-xl bg-white object-contain active:cursor-grabbing" />
              </AnimatePresence>
              {n > 1 && (
                <>
                  <button onClick={() => go(-1)} aria-label={tr("Previous photo")} className="absolute left-4 grid size-12 place-items-center rounded-full bg-ember text-white shadow-lift hover:bg-ember-dark"><ChevronLeft className="size-6" /></button>
                  <button onClick={() => go(1)} aria-label={tr("Next photo")} className="absolute right-4 grid size-12 place-items-center rounded-full bg-white text-bark shadow-lift hover:bg-cream"><ChevronRight className="size-6" /></button>
                </>
              )}
            </div>
            <div className="flex justify-center gap-2 pb-5" onClick={(e) => e.stopPropagation()}>
              {images.map((src, i) => (
                <button key={src} onClick={() => onActive(i)} aria-label={tr(`Photo ${i + 1}`)} className={cn('size-11 overflow-hidden rounded-lg ring-2', i === active ? 'ring-ember' : 'ring-transparent opacity-50')}>
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
