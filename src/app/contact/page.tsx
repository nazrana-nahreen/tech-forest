import { T } from '@/components/lang';
import Link from 'next/link';
import { Crumbs, PageBanner } from '@/components/crumbs';
import type { Metadata } from 'next';
import { ArrowRight, Mail, MessageSquareWarning, Phone, Wrench } from 'lucide-react';
import { SHOP } from '@/lib/utils';
import { StoreCard } from '@/components/store-map';
import { Reveal } from '@/components/reveal';
import { ContactForm } from './contact-form';

export const metadata: Metadata = { title: 'Contact us' };

export default function Contact() {
  return (
    <>
      <Crumbs items={[['Contact us']]} />
      <PageBanner title="Contact us" text="Questions about a product, a repair, a bulk order or a student project: call, write or walk in." />
    <div className="mx-auto max-w-7xl px-4 pb-12 lg:px-6">
      <div className="mt-6 grid gap-3.5 md:grid-cols-2">
        <Reveal><a href={`tel:${SHOP.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-4 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5 transition hover:-translate-y-0.5">
          <span className="grid size-11 place-items-center rounded-2xl bg-forest text-cream"><Phone className="size-6" /></span>
          <span><span className="text-sm text-muted"><T>Call us (</T><T>{SHOP.hours}</T>)</span><b className="block text-xl">{SHOP.phone}</b></span>
        </a></Reveal>
        <Reveal delay={0.05}><a href={`mailto:${SHOP.email}`} className="flex items-center gap-4 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5 transition hover:-translate-y-0.5">
          <span className="grid size-11 place-items-center rounded-2xl bg-ember text-white"><Mail className="size-6" /></span>
          <span><span className="text-sm text-muted"><T>Email us</T></span><b className="block text-xl">{SHOP.email}</b></span>
        </a></Reveal>
        <Reveal delay={0.1}><Link href="/account/complain" className="group flex items-center gap-4 rounded-3xl bg-sand/60 p-5 ring-1 ring-bark/5">
          <MessageSquareWarning className="size-9 text-ember" />
          <span className="flex-1"><b className="block text-lg"><T>Any complaint?</T></b><span className="text-sm text-muted"><T>Raise a complaint and track the reply</T></span></span>
          <ArrowRight className="size-5 transition group-hover:translate-x-1" />
        </Link></Reveal>
        <Reveal delay={0.15}><Link href="/servicing#book" className="group flex items-center gap-4 rounded-3xl bg-sand/60 p-5 ring-1 ring-bark/5">
          <Wrench className="size-9 text-forest" />
          <span className="flex-1"><b className="block text-lg"><T>Get your device fixed</T></b><span className="text-sm text-muted"><T>Request service — walk in or home pickup</T></span></span>
          <ArrowRight className="size-5 transition group-hover:translate-x-1" />
        </Link></Reveal>
      </div>

      <section className="mt-9">
        <h2 className="text-2xl font-semibold"><T>Our sales outlet</T></h2>
        <p className="mt-1 text-muted"><T>{`${SHOP.district} · ${SHOP.address}`}</T></p>
        <div className="mt-6"><StoreCard compact /></div>
      </section>

      <section className="mt-9 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="text-2xl font-semibold"><T>Send us a message</T></h2>
          <p className="mt-2 text-muted"><T>Questions about a product, bulk orders or a student project — we usually reply within a day.</T></p>
        </div>
        <ContactForm />
      </section>
    </div>
    </>
  );
}
