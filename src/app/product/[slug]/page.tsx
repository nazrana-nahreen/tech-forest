import { T } from '@/components/lang';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BatteryCharging, Bluetooth, Feather, GitCompareArrows, Headphones, Lightbulb, MapPin, Plug, ShieldCheck, Smartphone, Sparkles, Tag, Truck, Volume2, Wifi, Zap } from 'lucide-react';
import { bestSellers, boughtTogether, getProduct, getQuestions, offerFor, related } from '@/lib/queries';
import { getUser } from '@/lib/auth';
import { wishedIds } from '@/app/actions/wishlist';
import { deliveryInfo } from '@/lib/codes';
import { ProductGrid } from '@/components/product-card';
import { RecentlyViewed } from '@/components/recently-viewed';
import { ProductArt } from '@/components/product-art';
import { Crumbs } from '@/components/crumbs';
import { Reveal } from '@/components/reveal';
import { priceText, taka } from '@/lib/utils';
import type { Faq } from '@/lib/db/schema';
import { ProductDetail } from './product-detail';
import { FaqList, Questions, Reviews, SectionNav, SpecTable } from './product-sections';

export async function generateMetadata({ params }: PageProps<'/product/[slug]'>): Promise<Metadata> {
  const data = await getProduct((await params).slug);
  return data ? { title: data.product.name, description: data.product.description.slice(0, 160) } : { title: 'Not found' };
}

export default async function ProductPage({ params }: PageProps<'/product/[slug]'>) {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) notFound();
  const { product: p, reviews, stats } = data;
  const [together, similar, wished, user, questions, offer, best] = await Promise.all([
    boughtTogether(p.id, 5), related(p.id, p.categoryId, 5), wishedIds(), getUser(), getQuestions(p.id), offerFor(p.id), bestSellers(6),
  ]);
  const del = deliveryInfo();
  const mine = user ? reviews.find((r) => r.userId === user.id) : undefined;
  const specGroups = p.specGroups.length ? p.specGroups : [{ title: 'Specification', rows: Object.entries(p.specs).map(([k, v]) => ({ k, v })) }];
  const faqs: Faq[] = [
    ...p.faqs,
    { q: 'How long does delivery take?', a: `1–2 days inside ${del.district}, 3–5 days outside. Delivery costs ৳${del.inside} inside and ৳${del.outside} outside; orders over ৳${del.freeOver} are free.` },
    { q: 'Is cash on delivery available?', a: 'Yes, cash on delivery is available all over Bangladesh. You can also pay online with bKash, Nagad or a card.' },
    { q: 'What if the product arrives broken or damaged?', a: 'Tell us within 7 days of receiving it, with an unboxing video, and we will replace it.' },
    { q: 'How do I claim the warranty?', a: 'Bring it to our shop, or book a home pickup. We collect it from your home, fix it and bring it back.' },
  ];
  const tabs = [
    { id: 'description', label: 'Description' }, { id: 'specification', label: 'Specification' },
    { id: 'questions', label: `Questions (${questions.length})` }, { id: 'reviews', label: `Reviews (${stats.count})` }, { id: 'faq', label: 'FAQ' },
  ];

  const features = p.keyFeatures.slice(0, 6);
  const also = [...similar, ...together, ...best].filter((x, i, a) => x.id !== p.id && a.findIndex((y) => y.id === x.id) === i).slice(0, 4);

  return (
    <>
      <Crumbs items={[['Accessories', '/accessories'], ...(p.category ? [[p.category.name, `/accessories?category=${p.category.slug}`] as [string, string]] : []), [p.name]]} />

      <ProductDetail
        p={{
          id: p.id, slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, stock: p.stock, sku: p.sku,
          images: p.images, colors: p.colors, options: p.options, keyFeatures: p.keyFeatures, isNew: p.isNew,
          preorder: p.preorder, preorderNote: p.preorderNote, brand: p.brand?.name ?? null, warranty: p.brand?.warrantyMonths ?? null,
          categoryName: p.category?.name ?? null, icon: p.category?.icon ?? 'box',
        }}
        rating={stats}
        wished={wished.includes(p.id)}
        offer={offer ? { title: offer.title, slug: offer.slug, endsAt: offer.endsAt.toISOString() } : null}
        delivery={del}
      />

      <div>
        <SectionNav tabs={tabs} />
        <div className="bg-gradient-to-r from-[#dde4d9] to-[#c9d3c5]">
          <div className="mx-auto max-w-7xl px-4 py-3 lg:px-6">
            <section id="description" className="scroll-mt-36">
              {features.length > 0 && (
                <div className="mb-2 grid overflow-hidden bg-paper ring-1 ring-ink/25 md:grid-cols-[200px_1fr]">
                  <div className="grid place-content-center border-b-2 border-ink/50 bg-sand/60 px-4 py-4 text-center md:border-b-0 md:border-r-2">
                    <span className="font-nav text-sm uppercase text-ink/70"><T>Made for you</T></span>
                    <span className="font-nav text-2xl font-bold uppercase leading-tight"><T>Main features</T></span>
                  </div>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-4 px-4 py-4 sm:grid-cols-3 lg:flex lg:justify-evenly">
                    {features.map((f) => {
                      const Icon = featureIcon(f);
                      return <li key={f} className="text-center lg:w-[130px]"><span className="mx-auto grid size-14 place-items-center rounded-full border-2 border-ink/35 text-forest"><Icon className="size-7" strokeWidth={1.6} /></span><span className="mt-2 block text-[12.5px] font-semibold leading-tight text-ink/75"><T>{f}</T></span></li>;
                    })}
                  </ul>
                </div>
              )}
              <div className="bg-paper p-5 ring-1 ring-ink/25 md:p-6">
                <h2 className="text-lg font-semibold"><T>{`About ${p.name}`}</T></h2>
                <div className="mt-2 gap-8 space-y-3 text-sm leading-relaxed text-ink/75 md:columns-2">
                  {p.description.split(/\n\s*\n/).filter((t) => t.trim()).map((t, i) => <p key={i}><T>{t}</T></p>)}
                  <p><T>{p.brand ? `Get the original ${p.name} at Tech Forest, with ${p.brand.warrantyMonths}-month ${p.brand.name} warranty.` : `Get the original ${p.name} at Tech Forest.`}</T> <T>{`Order online for delivery anywhere in Bangladesh, or visit our shop in ${del.district}.`}</T></p>
                  <p className="break-inside-avoid bg-cream p-3"><b className="block text-ink"><T>{`What is the price of ${p.name} in Bangladesh?`}</T></b><T>{p.price > 0 ? `The latest price of ${p.name} at Tech Forest is ${taka(p.price)}.` : `The price of ${p.name} is coming soon. Call or WhatsApp us to ask.`}</T> <T>You can buy it from our website or visit our shop.</T></p>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl gap-3.5 px-4 pb-10 pt-3.5 lg:grid-cols-[1.2fr_1fr] lg:px-6">
          <Block id="specification" title="Specification">{specGroups.some((g) => g.rows.length) ? <SpecTable groups={specGroups} /> : <p className="py-4 text-center text-sm text-muted"><T>Full specification coming soon.</T></p>}</Block>
          <Block title="You may also like">
            <div className="grid grid-cols-2 gap-2">
              {also.map((s) => (
                <Link key={s.id} href={`/product/${s.slug}`} className="group flex flex-col border-b-2 border-ink/25 ring-1 ring-ink/10 transition hover:border-forest">
                  <span className="grid aspect-[5/4] place-items-center overflow-hidden bg-white p-2">
                    {s.images[0] ? <img src={s.images[0]} alt="" loading="lazy" className="size-full object-contain" /> : <ProductArt icon={s.categoryIcon} name={s.name} hex={s.colors[0]?.hex} className="h-full w-auto transition-transform duration-500 group-hover:scale-105" />}
                  </span>
                  <span className="flex flex-1 flex-col justify-between bg-sand/70 px-2 py-2 text-center">
                    <span className="line-clamp-2 text-[12.5px] font-semibold leading-snug"><T>{s.name}</T></span>
                    <b className="mt-1 text-[13px] text-forest"><T>{priceText(s.price)}</T></b>
                  </span>
                </Link>
              ))}
            </div>
            <Link href="/compare" className="mt-3 flex items-center justify-center gap-2 bg-sand/60 py-2 text-sm font-semibold text-forest"><GitCompareArrows className="size-4" /> <T>Open compare</T></Link>
          </Block>
          <Block id="questions" title={`Questions (${questions.length})`}>
            <Questions productId={p.id} items={questions.map((q) => ({ ...q, createdAt: q.createdAt.toISOString() }))} signedIn={!!user} slug={p.slug} />
          </Block>
          <Block id="reviews" title={`Reviews (${stats.count})`}>
            <Reviews productId={p.id} slug={p.slug} signedIn={!!user} stats={stats} videos={p.videos}
              mine={mine ? { rating: mine.rating, title: mine.title ?? '', body: mine.body } : null}
              reviews={reviews.map((r) => ({ id: r.id, rating: r.rating, title: r.title, body: r.body, mediaType: r.mediaType, mediaUrl: r.mediaUrl, verified: r.verified, author: r.author, createdAt: r.createdAt.toISOString(), mine: r.userId === user?.id }))} />
          </Block>
          <div className="lg:col-span-2"><Block id="faq" title="FAQ — good to know"><FaqList items={faqs} /></Block></div>
        </div>
      </div>

      {/* why buy */}
      <section className="mx-auto max-w-7xl px-4 pb-10 lg:px-6">
        <h2 className="text-center text-2xl font-semibold"><T>Why buy from Tech Forest?</T></h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[[ShieldCheck, 'Safe and genuine', 'Original products with brand warranty'], [Zap, 'Your style', 'Trendy gadgets, new collection'], [Truck, 'Fast delivery', 'Reliable home delivery across the country'], [Tag, 'Fair price', 'Clear prices on quality products']].map(([I, t, s], i) => {
            const Icon = I as typeof Tag;
            return (
              <Reveal key={t as string} delay={i * 0.06}>
                <div className="bangla h-full rounded-2xl bg-paper p-5 text-center shadow-soft ring-1 ring-bark/5">
                  <Icon className="mx-auto size-7 text-forest" />
                  <p className="mt-2 text-lg font-semibold"><T>{t as string}</T></p>
                  <p className="text-sm text-muted"><T>{s as string}</T></p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {together.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-6 lg:px-6">
          <Reveal className="text-center"><h2 className="text-2xl font-semibold md:text-3xl"><T>People also bought</T></h2><p className="mt-1 text-sm text-muted"><T>Products that go well with this one.</T></p></Reveal>
          <div className="mt-8"><ProductGrid items={together} wished={wished} /></div>
        </section>
      )}
      <RecentlyViewed exclude={p.id} />
    </>
  );
}

function Block({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="h-full min-w-0 scroll-mt-36 bg-paper p-4 shadow-soft md:p-5">
      <h2 className="mb-3 bg-sand py-1.5 text-center font-nav text-lg font-semibold uppercase tracking-wide text-ink/80"><T>{title}</T></h2>
      {children}
    </section>
  );
}

const FEATURE_ICONS: [RegExp, typeof Zap][] = [
  [/find|track|locat/i, MapPin], [/bluetooth|bt ?v?\d/i, Bluetooth], [/wi-?fi|wireless/i, Wifi], [/batter|mah|hour|\d ?h\b/i, BatteryCharging], [/charg|watt|\d ?w\b|power/i, Zap],
  [/usb|connector|port|cable|lightning/i, Plug], [/anc|noise|driver|codec|headphone/i, Headphones], [/sound|bass|speaker|audio/i, Volume2], [/light|lamp|led|lumen/i, Lightbulb],
  [/weight|compact|portable|\d ?g\b/i, Feather], [/phone|stand|screen|display/i, Smartphone], [/warrant|protect|safe|water|ip\d/i, ShieldCheck],
];
const featureIcon = (text: string) => FEATURE_ICONS.find(([re]) => re.test(text))?.[1] ?? Sparkles;
