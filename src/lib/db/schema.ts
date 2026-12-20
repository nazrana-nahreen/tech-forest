import { relations, sql } from 'drizzle-orm';
import {
  boolean, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex, index,
} from 'drizzle-orm/pg-core';

/* ============================================================
   Auth tables (Better Auth). Field keys must stay camelCase.
   ============================================================ */
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  // Tech Forest extras
  role: text('role').notNull().default('customer'), // customer | student | admin
  phone: text('phone'),
  phoneVerified: boolean('phone_verified').notNull().default(false),
  institution: text('institution'),
  level: text('level'), // school | college | university
  district: text('district'),
  className: text('class_name'), // class / year / department
  studentId: text('student_id'),
}, (t) => [uniqueIndex('user_phone_unique').on(t.phone)]);

/** One-time codes sent by SMS (sign up, password reset). Only a hash of the code is stored. */
export const phoneOtps = pgTable('phone_otps', {
  id: serial('id').primaryKey(),
  phone: text('phone').notNull(),
  purpose: text('purpose').notNull(), // signup | reset
  codeHash: text('code_hash').notNull(),
  attempts: integer('attempts').notNull().default(0),
  usedAt: timestamp('used_at'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [index('phone_otps_phone_idx').on(t.phone, t.purpose)]);

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/* ============================================================
   Catalogue
   ============================================================ */
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  icon: text('icon').notNull().default('box'),
  sort: integer('sort').notNull().default(0),
});

export const brands = pgTable('brands', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  warrantyMonths: integer('warranty_months').notNull().default(6),
  color: text('color').notNull().default('#1f4d2b'),
});

/** A colour choice; `image` shows that colour's photo, `delta` changes the price. */
export type Swatch = { name: string; hex: string; image?: string | null; delta?: number };
/** Extra selectable option such as "Applicable model" or "Capacity". */
export type OptionGroup = { name: string; values: { label: string; delta?: number }[] };
export type SpecGroup = { title: string; rows: { k: string; v: string }[] };
export type Faq = { q: string; a: string };
export type ProductVideo = { title: string; url: string; kind: 'demo' | 'setup' | 'unboxing' };

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  brandId: integer('brand_id').references(() => brands.id, { onDelete: 'set null' }),
  categoryId: integer('category_id').references(() => categories.id, { onDelete: 'set null' }),
  price: integer('price').notNull(), // whole taka
  comparePrice: integer('compare_price'),
  stock: integer('stock').notNull().default(0),
  lowStockAt: integer('low_stock_at').notNull().default(5),
  sku: text('sku'),
  description: text('description').notNull().default(''),
  specs: jsonb('specs').$type<Record<string, string>>().notNull().default({}),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  colors: jsonb('colors').$type<Swatch[]>().notNull().default([]),
  videos: jsonb('videos').$type<ProductVideo[]>().notNull().default([]),
  tags: jsonb('tags').$type<string[]>().notNull().default([]),
  keyFeatures: jsonb('key_features').$type<string[]>().notNull().default([]),
  specGroups: jsonb('spec_groups').$type<SpecGroup[]>().notNull().default([]),
  options: jsonb('options').$type<OptionGroup[]>().notNull().default([]),
  faqs: jsonb('faqs').$type<Faq[]>().notNull().default([]),
  preorder: boolean('preorder').notNull().default(false),
  preorderNote: text('preorder_note'),
  featured: boolean('featured').notNull().default(false),
  isNew: boolean('is_new').notNull().default(false),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [index('products_category_idx').on(t.categoryId), index('products_brand_idx').on(t.brandId)]);

export const inventoryMovements = pgTable('inventory_movements', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  delta: integer('delta').notNull(),
  reason: text('reason').notNull(), // restock | sale | cancel | adjust | damage
  note: text('note'),
  stockAfter: integer('stock_after').notNull(),
  createdBy: text('created_by'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(),
  title: text('title'),
  body: text('body').notNull(),
  mediaType: text('media_type'), // photo | video
  mediaUrl: text('media_url'),
  verified: boolean('verified').notNull().default(false),
  helpful: integer('helpful').notNull().default(0),
  hidden: boolean('hidden').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [uniqueIndex('reviews_user_product').on(t.userId, t.productId)]);

export const wishlist = pgTable('wishlist', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [uniqueIndex('wishlist_user_product').on(t.userId, t.productId)]);

/* ============================================================
   Orders & payments
   ============================================================ */
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(), // district
  delivery: text('delivery').notNull().default('delivery'), // delivery | pickup
  paymentMethod: text('payment_method').notNull().default('cod'), // cod | online
  paymentStatus: text('payment_status').notNull().default('unpaid'), // unpaid | pending | paid | failed
  tranId: text('tran_id'),
  valId: text('val_id'),
  subtotal: integer('subtotal').notNull(),
  shipping: integer('shipping').notNull(),
  total: integer('total').notNull(),
  status: text('status').notNull().default('pending'),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  color: text('color'),
  variant: text('variant'), // e.g. "Black / iPhone 15"
  preorder: boolean('preorder').notNull().default(false),
  price: integer('price').notNull(),
  qty: integer('qty').notNull(),
});

/* ============================================================
   Servicing (repairs) & Building (student projects)
   ============================================================ */
export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  device: text('device').notNull(), // mobile | laptop | desktop
  name: text('name').notNull(),
  description: text('description').notNull(),
  priceFrom: integer('price_from').notNull(),
  duration: text('duration').notNull(),
  icon: text('icon').notNull().default('wrench'),
});

export const repairs = pgTable('repairs', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  device: text('device').notNull(),
  brand: text('brand').notNull(),
  model: text('model').notNull(),
  serviceId: integer('service_id').references(() => services.id, { onDelete: 'set null' }),
  issue: text('issue').notNull(),
  preferredDate: text('preferred_date'),
  dropoff: text('dropoff').notNull().default('walk-in'), // walk-in | home-pickup
  pickupAddress: text('pickup_address'),
  pickupDistrict: text('pickup_district'),
  pickupSlot: text('pickup_slot'),
  pickupFee: integer('pickup_fee'),
  vehicle: text('vehicle'), // driver / vehicle assigned by admin
  orderCode: text('order_code'), // when the device was bought here
  status: text('status').notNull().default('received'),
  quote: integer('quote'),
  techNotes: text('tech_notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  kind: text('kind').notNull(), // drone | robotics | iot | science | electronics | software
  level: text('level').notNull(), // school | college | university
  institution: text('institution'),
  description: text('description').notNull(),
  budget: integer('budget'),
  deadline: text('deadline'),
  teamSize: integer('team_size'),
  needsReport: boolean('needs_report').notNull().default(false),
  status: text('status').notNull().default('submitted'),
  quote: integer('quote'),
  adminNotes: text('admin_notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

/* ============================================================
   Q&A, offers, account extras
   ============================================================ */
export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  question: text('question').notNull(),
  answer: text('answer'),
  answeredAt: timestamp('answered_at'),
  hidden: boolean('hidden').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [index('questions_product_idx').on(t.productId)]);

export const offers = pgTable('offers', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  summary: text('summary').notNull().default(''),
  body: text('body').notNull().default(''), // paragraphs separated by blank lines
  banner: text('banner'),
  theme: text('theme').notNull().default('forest'), // poster colours when no banner: forest | ember | bark
  outlet: text('outlet').notNull().default('All outlets & online'),
  terms: jsonb('terms').$type<string[]>().notNull().default([]),
  productIds: jsonb('product_ids').$type<number[]>().notNull().default([]),
  startsAt: timestamp('starts_at').notNull().defaultNow(),
  endsAt: timestamp('ends_at').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const addresses = pgTable('addresses', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  label: text('label').notNull().default('Home'),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  address: text('address').notNull(),
  district: text('district').notNull(),
  isDefault: boolean('is_default').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const complaints = pgTable('complaints', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  topic: text('topic').notNull(), // order | product | service | delivery | staff | other
  refCode: text('ref_code'),
  subject: text('subject').notNull(),
  details: text('details').notNull(),
  status: text('status').notNull().default('open'), // open | in-review | resolved | closed
  reply: text('reply'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/* ============================================================
   Relations
   ============================================================ */
export const productRelations = relations(products, ({ one, many }) => ({
  brand: one(brands, { fields: [products.brandId], references: [brands.id] }),
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  reviews: many(reviews),
}));
export const reviewRelations = relations(reviews, ({ one }) => ({
  product: one(products, { fields: [reviews.productId], references: [products.id] }),
  user: one(user, { fields: [reviews.userId], references: [user.id] }),
}));
export const orderRelations = relations(orders, ({ many }) => ({ items: many(orderItems) }));
export const orderItemRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));
export const repairRelations = relations(repairs, ({ one }) => ({
  service: one(services, { fields: [repairs.serviceId], references: [services.id] }),
}));

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type Offer = typeof offers.$inferSelect;
export const now = sql`now()`;
