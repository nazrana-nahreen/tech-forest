/**
 * npm run setup — applies migrations, seeds the catalogue (only into empty tables)
 * and creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD.
 * Stop the dev server first when using the embedded database (PGlite).
 */
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { hashPassword } from 'better-auth/crypto';
import * as schema from '../src/lib/db/schema';

// tiny .env loader
for (const f of ['.env.local', '.env']) {
  if (!existsSync(f)) continue;
  for (const line of readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

/** Deployed without a database: pack the catalogue into a file so the site can still be looked at. */
const PREVIEW = !!process.env.VERCEL && !process.env.DATABASE_URL;

async function connect() {
  const url = process.env.DATABASE_URL;
  if (url && /^postgres(ql)?:\/\//.test(url)) {
    const { default: postgres } = await import('postgres');
    const { drizzle } = await import('drizzle-orm/postgres-js');
    const { migrate } = await import('drizzle-orm/postgres-js/migrator');
    const client = postgres(cleanUrl(url), { prepare: false, max: 1 });
    const db = drizzle(client, { schema });
    return { db, migrate: () => migrate(db, { migrationsFolder: './drizzle' }), close: () => client.end() };
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  if (PREVIEW) {
    const client = new PGlite();
    const db = drizzle(client, { schema });
    return {
      db, migrate: () => migrate(db, { migrationsFolder: './drizzle' }),
      close: async () => {
        const dump = await client.dumpDataDir('none');
        mkdirSync('./.preview', { recursive: true });
        writeFileSync('./.preview/db.tar', Buffer.from(await dump.arrayBuffer()));
        await client.close();
      },
    };
  }
  const dir = process.env.PGLITE_DIR || './.data/pg';
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  return { db, migrate: () => migrate(db, { migrationsFolder: './drizzle' }), close: () => client.close() };
}

/** Hosts such as Neon add channel_binding to the URL; the driver would forward it and poolers refuse it. */
function cleanUrl(url: string) {
  const u = new URL(url);
  u.searchParams.delete('channel_binding');
  return u.toString();
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const CATEGORIES = [
  ['chargers', 'Chargers & Adapters', 'charger'], ['cables', 'Cables', 'cable'], ['power-banks', 'Power Banks', 'powerbank'],
  ['headphones', 'Headphones', 'headphones'], ['earbuds', 'Earbuds (TWS)', 'earbuds'], ['speakers', 'Speakers', 'speaker'],
  ['table-lights', 'Table & Desk Lights', 'lamp'], ['smart-watches', 'Smart Watches', 'watch'], ['cases-glass', 'Cases & Glass', 'case'],
  ['keyboards-mice', 'Keyboards & Mice', 'keyboard'], ['maker-kits', 'Maker & Project Kits', 'board'],
] as const;

const BRANDS = [
  ['Volt', 18, '#e8692a'], ['Pulse', 12, '#1f4d2b'], ['Lumen', 12, '#c8955f'], ['Boom', 6, '#3f6b3a'],
  ['Chrono', 6, '#4a2e1c'], ['Shield', 3, '#5b6b5f'], ['Keystone', 12, '#2d3b30'], ['Forge', 3, '#b4532a'],
] as const;

const C = {
  forest: { name: 'Forest', hex: '#1f4d2b' }, ember: { name: 'Ember', hex: '#e8692a' }, cream: { name: 'Cream', hex: '#efe6d2' },
  graphite: { name: 'Graphite', hex: '#34383a' }, sky: { name: 'Sky', hex: '#7fa7d9' }, walnut: { name: 'Walnut', hex: '#6b4429' },
  white: { name: 'White', hex: '#f4f4f1' }, sage: { name: 'Sage', hex: '#9db59a' },
};

type P = [name: string, brand: string, cat: string, price: number, cmp: number | null, stock: number, model: string, colors: (keyof typeof C)[], featured: boolean, isNew: boolean, desc: string, specs: Record<string, string>];
const PRODUCTS: P[] = [
  ['Pulse Max ANC Headphones', 'Pulse', 'headphones', 12990, 14990, 14, 'headphones', ['sky', 'forest', 'ember', 'graphite', 'cream'], true, true, 'Over-ear headphones with adaptive noise cancelling, memory-foam cushions and 40 hours of playback.', { ANC: 'Adaptive hybrid', Battery: '40 h', Driver: '40 mm', Codec: 'LDAC / AAC', Weight: '265 g' }],
  ['Pulse Studio Lite Headphones', 'Pulse', 'headphones', 4490, null, 22, 'headphones', ['graphite', 'cream', 'sage'], false, false, 'Light on-ear headphones for study sessions and calls, with a foldable frame.', { Battery: '30 h', Mic: 'ENC dual mic', Weight: '180 g' }],
  ['Pulse Buds Pro ANC', 'Pulse', 'earbuds', 5490, 6490, 30, 'earbuds', ['white', 'graphite', 'forest'], true, false, 'True wireless earbuds with ANC, transparency mode and wireless charging case.', { ANC: '−42 dB', Battery: '8 h + 32 h case', Water: 'IPX5', Bluetooth: '5.4' }],
  ['Pulse Buds Lite', 'Pulse', 'earbuds', 1890, 2290, 60, 'earbuds', ['white', 'graphite'], false, false, 'Everyday wireless earbuds with low-latency game mode.', { Battery: '6 h + 24 h case', Bluetooth: '5.3' }],
  ['Volt 65W GaN 3-Port Charger', 'Volt', 'chargers', 3290, 3990, 80, 'charger', ['white', 'graphite'], true, false, 'Compact GaN charger that fast-charges a laptop, phone and earbuds at the same time.', { Output: '65 W max', Ports: '2× USB-C, 1× USB-A', Protocols: 'PD 3.0, PPS, QC' }],
  ['Volt 25W USB-C Fast Charger', 'Volt', 'chargers', 990, 1290, 120, 'charger', ['white', 'graphite'], false, false, 'Super-fast 25 W PPS charger for Samsung and USB-C phones.', { Output: '25 W', Port: '1× USB-C' }],
  ['Volt 20,000mAh Power Bank 22.5W', 'Volt', 'power-banks', 2890, null, 45, 'powerbank', ['graphite', 'white', 'forest'], true, false, 'High-capacity power bank with digital display — charges a phone 4 to 5 times.', { Capacity: '20,000 mAh', Output: '22.5 W', Ports: '2× USB-A, 1× USB-C' }],
  ['Volt 10,000mAh MagGrip Power Bank', 'Volt', 'power-banks', 2190, 2590, 4, 'powerbank', ['cream', 'sage', 'graphite'], false, true, 'Slim magnetic power bank that snaps to the back of your phone.', { Capacity: '10,000 mAh', Wireless: '15 W magnetic', Wired: '20 W' }],
  ['Volt Braided USB-C Cable 100W (2m)', 'Volt', 'cables', 590, 790, 150, 'cable', ['graphite', 'ember', 'cream'], false, false, 'Nylon-braided USB-C to USB-C cable rated for 100 W laptop charging.', { Length: '2 m', Power: '100 W', Data: '480 Mbps' }],
  ['Volt USB-C to Lightning Cable (1m)', 'Volt', 'cables', 690, null, 90, 'cable', ['white'], false, false, 'Fast-charging USB-C to Lightning cable for iPhone.', { Length: '1 m', Power: '27 W PD' }],
  ['Lumen Arc LED Desk Lamp', 'Lumen', 'table-lights', 2490, 2990, 25, 'lamp', ['cream', 'forest', 'graphite', 'walnut'], true, true, 'Eye-care desk lamp with 5 colour temperatures, touch dimmer and a wireless phone charger base.', { Brightness: '600 lm', 'Colour temp': '2700–6500 K', Extra: '10 W wireless charger' }],
  ['Lumen Study Clip Lamp (Rechargeable)', 'Lumen', 'table-lights', 1290, null, 35, 'lamp', ['white', 'sage'], false, false, 'Clip-on rechargeable reading light — perfect for hostel desks and bunk beds.', { Battery: '2000 mAh', Runtime: 'Up to 12 h' }],
  ['Boom Cube Bluetooth Speaker', 'Boom', 'speakers', 2990, null, 28, 'speaker', ['forest', 'ember', 'graphite'], false, false, 'Pocket-size speaker with big 360° sound and IP67 water resistance.', { Output: '10 W', Battery: '16 h', Water: 'IP67' }],
  ['Boom Party 40W Speaker', 'Boom', 'speakers', 7490, 8490, 9, 'speaker', ['graphite', 'forest'], false, true, 'Party speaker with deep bass, RGB light ring and karaoke mic input.', { Output: '40 W', Battery: '20 h', Extra: 'Mic input, TWS pairing' }],
  ['Chrono Fit 3 Smart Watch', 'Chrono', 'smart-watches', 3990, 4990, 18, 'watch', ['graphite', 'forest', 'cream'], true, false, 'AMOLED smart watch with Bluetooth calling, SpO2, sleep tracking and 100+ sports modes.', { Display: '1.43" AMOLED', Battery: 'Up to 10 days', Water: 'IP68' }],
  ['Shield 9H Tempered Glass', 'Shield', 'cases-glass', 350, 500, 300, 'case', ['white'], false, false, 'Edge-to-edge tempered glass with install frame — fitted free at the shop.', { Hardness: '9H', Coating: 'Oleophobic' }],
  ['Shield Carbon Slim Case', 'Shield', 'cases-glass', 890, null, 110, 'case', ['graphite', 'forest', 'ember'], false, false, 'Slim aramid-fibre case with raised camera lip and magnetic charging support.', { Material: 'Aramid fibre', Weight: '14 g' }],
  ['Keystone K87 Mechanical Keyboard', 'Keystone', 'keyboards-mice', 4990, null, 12, 'keyboard', ['graphite', 'cream', 'forest'], false, true, 'Tenkeyless hot-swap mechanical keyboard with wireless and wired modes.', { Layout: 'TKL 87 keys', Switch: 'Hot-swap linear', Connection: '2.4G / BT / USB-C' }],
  ['Keystone Silent Wireless Mouse', 'Keystone', 'keyboards-mice', 990, 1190, 40, 'mouse', ['graphite', 'cream', 'sage'], false, false, 'Quiet-click wireless mouse with a 12-month battery life.', { DPI: '800–2400', Connection: '2.4G USB' }],
  ['Forge Arduino Uno Starter Kit', 'Forge', 'maker-kits', 3490, 3990, 20, 'board', ['forest'], true, false, 'Everything to start electronics projects: Uno-compatible board, breadboard, sensors, LEDs, motors and a project guide.', { Board: 'Uno R3 compatible', Parts: '200+ pieces', Level: 'School / College' }],
  ['Forge Sensor Pack (37 sensors)', 'Forge', 'maker-kits', 1990, null, 15, 'board', ['forest'], false, false, '37 plug-and-play sensor modules for science fair and IoT projects.', { Includes: 'Ultrasonic, PIR, DHT11, IR, sound, flame…' }],
  ['Forge F450 Drone Frame Kit', 'Forge', 'maker-kits', 6990, 7990, 6, 'drone', ['graphite', 'ember'], false, true, 'Quadcopter frame kit with motors, ESCs and propellers — the base for university drone projects.', { Frame: 'F450 glass fibre', Motors: '4× 920KV brushless', ESC: '4× 30A' }],
  ['Forge ESP32 Wi-Fi Dev Board', 'Forge', 'maker-kits', 690, null, 3, 'board', ['forest'], false, false, 'Wi-Fi + Bluetooth microcontroller for IoT and smart-home projects.', { Chip: 'ESP32-WROOM-32', Connectivity: 'Wi-Fi, BLE' }],
];

type Own = Omit<typeof schema.products.$inferInsert, 'id' | 'categoryId' | 'brandId'> & { cat: string; brand?: string };
const OWN = JSON.parse(readFileSync('./scripts/shop-products.json', 'utf8')) as Own[];

const SERVICES: [string, string, string, number, string, string][] = [
  ['mobile', 'Screen Replacement', 'Cracked or dead display replaced with high-grade panels.', 1500, '45–90 min', 'screen'],
  ['mobile', 'Battery Replacement', 'Swollen or fast-draining battery swapped with a fresh cell.', 1200, '30–60 min', 'battery'],
  ['mobile', 'Charging Port Repair', 'Loose or dead charging port cleaned or replaced.', 600, '30–60 min', 'port'],
  ['mobile', 'Water Damage Recovery', 'Ultrasonic cleaning and board-level diagnosis after liquid damage.', 1000, '1–3 days', 'water'],
  ['mobile', 'Camera & Speaker Fix', 'Blurry camera, cracked lens, muffled speaker or mic.', 800, '1–2 h', 'camera'],
  ['mobile', 'Software & Unlock', 'OS reinstall, FRP/pattern unlock, virus removal, data backup.', 500, '1–24 h', 'chip'],
  ['laptop', 'Display Replacement', 'Broken, flickering or lined laptop screens replaced.', 3500, '1–2 days', 'screen'],
  ['laptop', 'Keyboard Replacement', 'Dead keys or liquid-damaged keyboards replaced.', 1800, '1 day', 'keyboard'],
  ['laptop', 'Battery Replacement', 'New battery for laptops that die off the charger.', 2500, '1 day', 'battery'],
  ['laptop', 'Thermal Service', 'Fan cleaning and fresh thermal paste for overheating laptops.', 800, '2–4 h', 'fan'],
  ['laptop', 'SSD & RAM Upgrade', 'Faster boot and multitasking — parts priced separately.', 500, '1–2 h', 'chip'],
  ['laptop', 'Motherboard Repair', 'No power, no display or short circuits fixed at chip level.', 3000, '2–5 days', 'board'],
  ['desktop', 'Custom PC Build', 'We assemble, cable-manage and stress-test your new PC.', 1000, '1 day', 'desktop'],
  ['desktop', 'Power Supply Fix', 'Dead PC or random shutdowns traced and repaired.', 800, '1 day', 'bolt'],
  ['desktop', 'GPU / RAM Upgrade', 'Install and tune new graphics cards and memory.', 500, '1–2 h', 'chip'],
  ['desktop', 'OS & Virus Clean-up', 'Windows install, drivers, antivirus and data backup.', 600, '2–6 h', 'shield'],
  ['desktop', 'Overheating & Cleaning', 'Deep dust clean, fan and cooler service.', 600, '2–4 h', 'fan'],
  ['desktop', 'Motherboard Diagnosis', 'Board-level diagnosis for no-boot desktops.', 1500, '1–3 days', 'board'],
];

const PHONE_MODELS = ['iPhone 13', 'iPhone 14', 'iPhone 15', 'iPhone 16', 'Samsung Galaxy A55', 'Samsung Galaxy S24', 'Xiaomi Redmi Note 13'];

/** Key features, grouped specs, extra options, FAQs and pre-order flags for a seed product. */
function extras(p: P) {
  const [, brand, cat, , , , , , , , , specs] = p;
  const rows = Object.entries(specs).map(([k, v]) => ({ k, v }));
  const months = BRANDS.find((b) => b[0] === brand)?.[1] ?? 6;
  const options: { name: string; values: { label: string; delta?: number }[] }[] = [];
  if (cat === 'cases-glass') options.push({ name: 'Applicable model', values: PHONE_MODELS.map((label) => ({ label })) });
  if (p[0].includes('Braided USB-C Cable')) options.push({ name: 'Length', values: [{ label: '1 m', delta: -100 }, { label: '2 m' }, { label: '3 m', delta: 150 }] });
  if (cat === 'smart-watches') options.push({ name: 'Strap', values: [{ label: 'Silicone' }, { label: 'Nylon loop', delta: 300 }, { label: 'Metal mesh', delta: 600 }] });
  const isDrone = p[0].includes('Drone');
  return {
    keyFeatures: rows.slice(0, 5).map((r) => `${r.k}: ${r.v}`),
    specGroups: [
      { title: 'Main Features', rows },
      { title: 'Warranty', rows: [{ k: 'Manufacturing warranty', v: `${months} months` }, { k: 'Claim', v: 'At the Tech Forest shop or by home pickup' }] },
    ],
    options,
    faqs: cat === 'cases-glass'
      ? [{ q: 'Will it fit my phone model?', a: 'Choose your exact model from the list. If you are not sure, message us your model name and we will check.' }]
      : [],
    preorder: isDrone,
    preorderNote: isDrone ? 'Pre-order items arrive in 15–20 days.' : null,
  };
}

async function main() {
  if (PREVIEW) console.warn('! DATABASE_URL is not set: building a PREVIEW. Nothing visitors send is saved. Connect a Postgres database (Vercel → Storage → Neon) and redeploy to go live.');
  else if (process.env.VERCEL && !process.env.BETTER_AUTH_SECRET) throw new Error('BETTER_AUTH_SECRET is missing. Add it in Vercel → Environment Variables, then redeploy.');
  const { db, migrate, close } = await connect();
  console.log('• applying migrations…');
  await migrate();

  const [{ n: catCount }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.categories);
  const fresh = catCount === 0; // sample data goes in once only, so nothing deleted in the admin comes back on the next deploy
  if (fresh) {
    console.log('• seeding categories, brands, products…');
    const cats = await db.insert(schema.categories).values(CATEGORIES.map(([s, name, icon], i) => ({ slug: s, name, icon, sort: i }))).returning();
    const brs = await db.insert(schema.brands).values(BRANDS.map(([name, warrantyMonths, color]) => ({ name, slug: slug(name), warrantyMonths, color }))).returning();
    for (const p of PRODUCTS) {
      const [name, brand, cat, price, cmp, stock, , colors, featured, isNew, description, specs] = p;
      const [row] = await db.insert(schema.products).values({
        slug: slug(name), name, price, comparePrice: cmp, stock, featured, isNew, description, specs,
        brandId: brs.find((b) => b.name === brand)!.id, categoryId: cats.find((c) => c.slug === cat)!.id,
        colors: colors.map((c) => C[c]), ...extras(p),
        sku: 'TF-' + String(PRODUCTS.indexOf(p) + 1).padStart(4, '0'),
      }).returning();
      await db.insert(schema.inventoryMovements).values({ productId: row.id, delta: stock, reason: 'restock', note: 'Opening stock', stockAfter: stock });
    }
    // the shop's own products, with photos in public/uploads
    const [gadgets] = await db.insert(schema.categories).values({ slug: 'gadgets', name: 'Gadgets & Home', icon: 'chip', sort: 50 }).returning();
    const [hoco] = await db.insert(schema.brands).values({ name: 'Hoco', slug: 'hoco', warrantyMonths: 6 }).returning();
    for (const { cat, brand, ...p } of OWN) {
      await db.insert(schema.products).values({
        ...p, categoryId: [...cats, gadgets].find((c) => c.slug === cat)!.id, brandId: brand === 'hoco' ? hoco.id : null,
      });
    }
  }

  // v3: fill key features / spec groups / options for products seeded before they existed
  for (const p of PRODUCTS) {
    const row = await db.query.products.findFirst({ where: eq(schema.products.slug, slug(p[0])) });
    if (row && row.keyFeatures.length === 0 && row.specGroups.length === 0) {
      await db.update(schema.products).set(extras(p)).where(eq(schema.products.id, row.id));
    }
  }

  const [{ n: offerCount }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.offers);
  if (fresh && offerCount === 0) {
    console.log('• seeding sample offers…');
    const all = await db.select({ id: schema.products.id, slug: schema.products.slug, featured: schema.products.featured, cat: schema.products.categoryId }).from(schema.products);
    const day = 86_400_000;
    const now = Date.now();
    await db.insert(schema.offers).values([
      {
        slug: 'winter-tech-fest', title: 'Winter Tech Fest', theme: 'ember',
        summary: 'Up to 25% off on headphones, chargers, power banks and smart watches — plus free delivery over ৳5,000.',
        body: 'Winter Tech Fest is live at Tech Forest!\n\nPick up selected headphones, chargers, power banks and smart watches at special prices. Every offer item comes with full brand warranty and free fitting at the shop.',
        terms: ['Offer runs while stock lasts.', 'Valid for online orders and shop purchases.', 'Order must be placed within the offer period.', 'Only one offer can be used on a product.', 'Tech Forest may change or end the offer at any time.'],
        productIds: all.filter((x) => x.featured).map((x) => x.id), startsAt: new Date(now - 3 * day), endsAt: new Date(now + 18 * day),
      },
      {
        slug: 'student-project-month', title: 'Student Project Month', theme: 'forest',
        summary: 'Maker kits and sensor packs at student prices, with a free project consultation.',
        body: 'Building a science fair model, a drone or an IoT project?\n\nShow your student ID and get special prices on maker kits, plus a free 30-minute consultation with our project team.',
        terms: ['Student ID or a signed-up student account is required.', 'Consultation can be booked from the Build a Project page.', 'Offer runs while stock lasts.'],
        productIds: all.filter((x) => x.slug.startsWith('forge-')).map((x) => x.id), startsAt: new Date(now - day), endsAt: new Date(now + 28 * day),
      },
      {
        slug: 'free-glass-fitting', title: 'Free Glass Fitting', theme: 'bark',
        summary: 'Buy any tempered glass or case and we fit it for free — dust-free and bubble-free.',
        body: 'Buy any Shield tempered glass or case from Tech Forest and our technicians will fit it for you, free of charge.',
        terms: ['Fitting is done at the shop.', 'Home pickup customers get fitting before delivery.'],
        productIds: all.filter((x) => x.slug.startsWith('shield-')).map((x) => x.id), startsAt: new Date(now - 10 * day), endsAt: new Date(now + 45 * day),
      },
    ]);
  }

  const [{ n: svcCount }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.services);
  if (fresh && svcCount === 0) {
    console.log('• seeding services…');
    await db.insert(schema.services).values(SERVICES.map(([device, name, description, priceFrom, duration, icon]) => ({ device, name, description, priceFrom, duration, icon })));
  }

  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const pass = process.env.ADMIN_PASSWORD || '';
  const weak = !!process.env.VERCEL && /^(change|password|admin)/i.test(pass);
  if (PREVIEW || weak) {
    console.log(weak ? '! ADMIN_PASSWORD is too easy, so no admin was created' : '• preview: no admin account');
  } else if (email && pass) {
    const existing = await db.select().from(schema.user).where(eq(schema.user.email, email));
    if (existing.length === 0) {
      const id = randomUUID();
      await db.insert(schema.user).values({ id, name: 'Tech Forest Admin', email, emailVerified: true, role: 'admin' });
      await db.insert(schema.account).values({ id: randomUUID(), accountId: id, providerId: 'credential', userId: id, password: await hashPassword(pass) });
      console.log(`• admin created: ${email}`);
    } else if (existing[0].role !== 'admin') {
      await db.update(schema.user).set({ role: 'admin' }).where(eq(schema.user.email, email));
      console.log(`• ${email} promoted to admin`);
    }
  } else {
    console.log('• ADMIN_EMAIL / ADMIN_PASSWORD not set — no admin created');
  }
  await close();
  console.log('✓ setup complete');
}

main().catch((e) => { console.error(e); process.exit(1); });
