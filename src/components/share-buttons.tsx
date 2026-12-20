'use client';
import { T } from '@/components/lang';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const open = (to: 'facebook' | 'whatsapp') => {
    const url = location.href;
    window.open(to === 'facebook' ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` : `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, '_blank', 'noopener,noreferrer');
  };
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <b className="mr-1"><T>Share:</T></b>
      <button onClick={() => open('facebook')} className="rounded-full bg-[#1877f2] px-3.5 py-1.5 text-xs font-semibold text-white"><T>Facebook</T></button>
      <button onClick={() => open('whatsapp')} className="rounded-full bg-[#25d366] px-3.5 py-1.5 text-xs font-semibold text-white"><T>WhatsApp</T></button>
      <button onClick={() => navigator.clipboard?.writeText(location.href).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}
        className="flex items-center gap-1 rounded-full bg-sand px-3.5 py-1.5 text-xs font-semibold">{copied ? <><Check className="size-3.5" /> <T>Copied</T></> : <><Copy className="size-3.5" /> <T>Copy link</T></>}</button>
    </div>
  );
}
