import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ChevronRight, GitCompareArrows, ShieldCheck, Tag, Truck, Zap } from 'lucide-react';
import { boughtTogether, getProduct, getQuestions, offerFor, related } from '@/lib/queries';
import { getUser } from '@/lib/auth';
import { wishedIds } from '@/app/actions/wishlist';
import { deliveryInfo } from '@/lib/codes';
import { ProductGrid } from '@/components/product-card';
import { RecentlyViewed } from '@/components/recently-viewed';
import { LineIcon } from '@/components/line-icon';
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
  const [together, similar, wished, user, questions, offer] = await Promise.all([
    boughtTogether(p.id, 5), related(p.id, p.categoryId, 5), wishedIds(), getUser(), getQuestions(p.id), offerFor(p.id),
  ]);
  const del = deliveryInfo();
  const mine = user ? reviews.find((r) => r.userId === user.id) : undefined;
  const specGroups = p.specGroups.length ? p.specGroups : [{ title: 'Specification', rows: Object.entries(p.specs).map(([k, v]) => ({ k, v })) }];
  const faqs: Faq[] = [
    ...p.faqs,
    { q: 'ডেলিভারি কত দিনে পাবো?', a: `${del.district}-এর ভেতরে ১–২ দিন, বাইরে ৩–৫ দিন। ডেলিভারি চার্জ ভেতরে ৳${del.inside}, বাইরে ৳${del.outside}; ৳${del.freeOver}-এর বেশি অর্ডারে ফ্রি।` },
    { q: 'Cash on Delivery আছে?', a: 'হ্যাঁ, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি আছে। চাইলে bKash, Nagad বা কার্ডেও অনলাইনে পেমেন্ট করতে পারবেন।' },
    { q: 'পণ্য ভাঙা/ড্যামেজ এলে কী হবে?', a: 'পণ্য হাতে পাওয়ার ৭ দিনের মধ্যে আনবক্সিং ভিডিওসহ জানালে আমরা রিপ্লেস করে দেব।' },
    { q: 'ওয়ারেন্টি কীভাবে পাবো?', a: 'আমাদের দোকানে নিয়ে আসুন, অথবা হোম পিকআপ বুক করুন — আমরা বাসা থেকে নিয়ে ঠিক করে আবার পৌঁছে দেব।' },
  ];
  const tabs = [
    { id: 'specification', label: 'Specification' }, { id: 'description', label: 'Description' },
    { id: 'questions', label: `Questions (${questions.length})` }, { id: 'reviews', label: `Reviews (${stats.count})` }, { id: 'faq', label: 'FAQ' },
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="mx-auto flex max-w-7xl flex-wrap items-center gap-1 px-4 pt-6 text-xs text-muted lg:px-6">
        <Link href="/" className="hover:text-forest">Home</Link><ChevronRight className="size-3" />
        <Link href="/accessories" className="hover:text-forest">Accessories</Link><ChevronRight className="size-3" />
        {p.category && <><Link href={`/accessories?category=${p.category.slug}`} className="hover:text-forest">{p.category.name}</Link><ChevronRight className="size-3" /></>}
        {p.brand && <><Link href={`/accessories?brand=${p.brand.slug}`} className="hover:text-forest">{p.brand.name}</Link><ChevronRight className="size-3" /></>}
        <span className="line-clamp-1 text-ink">{p.name}</span>
      </nav>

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

      <div className="border-t border-bark/10 bg-sand/30">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 lg:grid-cols-[1fr_320px] lg:px-6">
          <div className="min-w-0">
            <SectionNav tabs={tabs} />
            <Block id="specification" title="Specification"><SpecTable groups={specGroups} /></Block>
            <Block id="description" title="Description">
              <h3 className="font-sans text-xl font-semibold">{p.name}</h3>
              <div className="mt-2 space-y-3 leading-relaxed text-bark/85">{p.description.split(/\n\s*\n/).map((t, i) => <p key={i}>{t}</p>)}</div>
              <h3 className="mt-6 font-sans text-xl font-semibold">Buy {p.name} from Tech Forest</h3>
              <p className="mt-2 leading-relaxed text-bark/85">
                Get the original {p.name} at Tech Forest{p.brand ? `, with ${p.brand.warrantyMonths}-month ${p.brand.name} warranty` : ''}. Order online for delivery anywhere in Bangladesh, or visit our shop in {del.district}.
              </p>
              <div className="mt-6 rounded-2xl bg-sand/50 p-5">
                <p className="font-semibold">What is the price of {p.name} in Bangladesh?</p>
                <p className="mt-1 text-sm text-bark/80">The latest price of {p.name} at Tech Forest is {p.price > 0 ? taka(p.price) : 'coming soon — call or WhatsApp us'}. You can buy it from our website or visit our shop.</p>
              </div>
            </Block>
            <Block id="questions" title={`Questions (${questions.length})`}>
              <Questions productId={p.id} items={questions.map((q) => ({ ...q, createdAt: q.createdAt.toISOString() }))} signedIn={!!user} slug={p.slug} />
            </Block>
            <Block id="reviews" title={`Reviews (${stats.count})`}>
              <Reviews productId={p.id} slug={p.slug} signedIn={!!user} stats={stats} videos={p.videos}
                mine={mine ? { rating: mine.rating, title: mine.title ?? '', body: mine.body } : null}
                reviews={reviews.map((r) => ({ id: r.id, rating: r.rating, title: r.title, body: r.body, mediaType: r.mediaType, mediaUrl: r.mediaUrl, verified: r.verified, author: r.author, createdAt: r.createdAt.toISOString(), mine: r.userId === user?.id }))} />
            </Block>
            <Block id="faq" title="FAQ — যা জানতে চাও"><FaqList items={faqs} /></Block>
          </div>

          <aside className="lg:pt-[72px]">
            <div className="card p-5 lg:sticky lg:top-44">
              <h2 className="text-center font-sans text-lg font-semibold text-forest">Similar products</h2>
              <div className="mt-3 divide-y divide-bark/10">
                {similar.length === 0 && <p className="py-4 text-center text-sm text-muted">More coming soon.</p>}
                {similar.map((s) => (
                  <Link key={s.id} href={`/product/${s.slug}`} className="group flex gap-3 py-3">
                    <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-sand text-forest">
                      {s.images[0] ? <img src={s.images[0]} alt="" className="size-full object-cover" /> : <LineIcon name={s.categoryIcon || 'box'} className="size-9" />}
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-medium group-hover:text-forest">{s.name}</span>
                      <span className="mt-1 flex items-baseline gap-2"><b className="text-ember">{priceText(s.price)}</b>{s.comparePrice && <s className="text-xs text-muted">{taka(s.comparePrice)}</s>}</span>
                    </span>
                  </Link>
                ))}
              </div>
              <Link href="/compare" className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-sand/60 py-2 text-sm font-semibold text-forest"><GitCompareArrows className="size-4" /> Open compare</Link>
            </div>
          </aside>
        </div>
      </div>

      {/* why buy */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <h2 className="bangla text-center text-3xl font-bold text-forest">কেন Tech Forest থেকে কিনবেন?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[[ShieldCheck, 'সুরক্ষিত ও আসল', 'ব্র্যান্ড ওয়ারেন্টিসহ আসল পণ্য'], [Zap, 'আপনার স্টাইলে', 'ট্রেন্ডি গ্যাজেট, নতুন কালেকশন'], [Truck, 'দ্রুত ডেলিভারি', 'সারা দেশে নির্ভরযোগ্য হোম ডেলিভারি'], [Tag, 'ন্যায্য দাম', 'মানসম্মত পণ্যে স্বচ্ছ মূল্য']].map(([I, t, s], i) => {
            const Icon = I as typeof Tag;
            return (
              <Reveal key={t as string} delay={i * 0.06}>
                <div className="bangla h-full rounded-2xl bg-paper p-5 text-center shadow-soft ring-1 ring-bark/5">
                  <Icon className="mx-auto size-7 text-forest" />
                  <p className="mt-2 text-lg font-semibold">{t as string}</p>
                  <p className="text-sm text-muted">{s as string}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {together.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-6 lg:px-6">
          <Reveal className="text-center"><h2 className="text-4xl font-bold text-forest">People also bought</h2><p className="mt-2 text-muted">Products that go well with this one.</p></Reveal>
          <div className="mt-8"><ProductGrid items={together} wished={wished} /></div>
        </section>
      )}
      <RecentlyViewed exclude={p.id} />
    </>
  );
}

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-4 scroll-mt-32 rounded-3xl bg-paper p-5 shadow-soft ring-1 ring-bark/5 md:p-6">
      <h2 className="mb-5 font-sans text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
