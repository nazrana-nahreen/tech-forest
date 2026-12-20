import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function taka(n: number | null | undefined) {
  return '৳' + Number(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

/** A product with no price yet (0) is shown but can't be bought. */
export const PRICE_SOON = 'Price coming soon';
export function priceText(n: number) {
  return n > 0 ? taka(n) : PRICE_SOON;
}

export function discount(price: number, compare?: number | null) {
  return compare && compare > price ? Math.round((1 - price / compare) * 100) : 0;
}

export function fmtDate(d: Date | string | null | undefined) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 80);
}

/** The environment value, or the shop's own detail when it is unset or still the sample text from .env.example. */
const own = (v: string | undefined, shop: string) => (v && !/XXX|^Your shop/.test(v) ? v : shop);

export const SHOP = {
  phone: own(process.env.NEXT_PUBLIC_SHOP_PHONE, '01316-762963'),
  whatsapp: own(process.env.NEXT_PUBLIC_SHOP_WHATSAPP, '8801316762963'),
  email: own(process.env.NEXT_PUBLIC_SHOP_EMAIL, 'hello@techforest.shop'),
  address: own(process.env.NEXT_PUBLIC_SHOP_ADDRESS, 'Port Main Market, Bandar, Chattogram 4100, Bangladesh'),
  hours: own(process.env.NEXT_PUBLIC_SHOP_HOURS, 'Sat–Thu · 10:00–21:00'),
  district: own(process.env.NEXT_PUBLIC_SHOP_DISTRICT, 'Chattogram'),
  /** Google Maps search text or "lat,lng" for the shop pin */
  map: own(process.env.NEXT_PUBLIC_SHOP_MAP, 'Port Main Market, Bandar, Chattogram 4100'),
  facebook: own(process.env.NEXT_PUBLIC_SHOP_FACEBOOK, 'https://www.facebook.com/techforest26'),
  /** The YouTube icon shows once the channel link is set. */
  youtube: own(process.env.NEXT_PUBLIC_SHOP_YOUTUBE, ''),
};

export const mapEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=17&output=embed`;
export const mapDirections = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
export const mapLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/** Normalise a Bangladeshi mobile number to 01XXXXXXXXX, or null when invalid. */
export function bdPhone(raw: string | null | undefined): string | null {
  const s = String(raw ?? '').replace(/[\s-]/g, '').replace(/^\+?88/, '');
  return /^01[3-9]\d{8}$/.test(s) ? s : null;
}

/** Loyalty points: 1 point for every ৳100 spent. */
export const pointsFor = (amount: number) => Math.floor(amount / 100);

export const DISTRICTS = [
  'Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura', 'Brahmanbaria', 'Chandpur', 'Chapai Nawabganj', 'Chattogram',
  'Chuadanga', "Cox's Bazar", 'Cumilla', 'Dhaka', 'Dinajpur', 'Faridpur', 'Feni', 'Gaibandha', 'Gazipur', 'Gopalganj', 'Habiganj',
  'Jamalpur', 'Jashore', 'Jhalokathi', 'Jhenaidah', 'Joypurhat', 'Khagrachhari', 'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia',
  'Lakshmipur', 'Lalmonirhat', 'Madaripur', 'Magura', 'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj', 'Mymensingh', 'Naogaon',
  'Narail', 'Narayanganj', 'Narsingdi', 'Natore', 'Netrokona', 'Nilphamari', 'Noakhali', 'Pabna', 'Panchagarh', 'Patuakhali',
  'Pirojpur', 'Rajbari', 'Rajshahi', 'Rangamati', 'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj',
  'Sylhet', 'Tangail', 'Thakurgaon',
] as const;

export const ORDER_FLOW = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'] as const;
export const ORDER_STATUSES = [...ORDER_FLOW, 'cancelled'] as const;
export const REPAIR_FLOW = ['received', 'diagnosing', 'awaiting-approval', 'repairing', 'ready', 'collected'] as const;
/** Home pickup: our vehicle collects the device and brings it back after the repair. */
export const PICKUP_FLOW = ['pickup-scheduled', 'picked-up', 'diagnosing', 'awaiting-approval', 'repairing', 'out-for-delivery', 'delivered-back'] as const;
export const REPAIR_STATUSES = [...new Set([...REPAIR_FLOW, ...PICKUP_FLOW]), 'cancelled'] as const;
export const repairFlow = (dropoff: string): readonly string[] => (dropoff === 'home-pickup' ? PICKUP_FLOW : REPAIR_FLOW);
export const PICKUP_SLOTS = ['10:00 – 13:00', '13:00 – 16:00', '16:00 – 19:00', '19:00 – 21:00'] as const;
export const COMPLAINT_TOPICS = [
  { id: 'order', name: 'An order' }, { id: 'product', name: 'A product' }, { id: 'service', name: 'A repair / service' },
  { id: 'delivery', name: 'Delivery' }, { id: 'staff', name: 'Staff behaviour' }, { id: 'other', name: 'Something else' },
] as const;
export const COMPLAINT_STATUSES = ['open', 'in-review', 'resolved', 'closed'] as const;
export const PROJECT_FLOW = ['submitted', 'reviewing', 'quoted', 'in-progress', 'testing', 'delivered'] as const;
export const PROJECT_STATUSES = [...PROJECT_FLOW, 'declined'] as const;

export const PROJECT_KINDS = [
  { id: 'drone', name: 'Drones & UAV', blurb: 'Quadcopters, FPV and autonomous drones with flight controllers.' },
  { id: 'robotics', name: 'Robotics', blurb: 'Line followers, robotic arms, obstacle-avoiding and soccer bots.' },
  { id: 'iot', name: 'IoT & Smart Home', blurb: 'ESP32/Arduino projects with sensors, apps and cloud dashboards.' },
  { id: 'science', name: 'Science Fair Models', blurb: 'Working models for school and college science fairs.' },
  { id: 'electronics', name: 'Electronics & Circuits', blurb: 'PCB design, power circuits, solar and renewable projects.' },
  { id: 'software', name: 'Software & AI', blurb: 'Apps, websites, ML models and thesis prototypes.' },
] as const;

export const LEVELS = [
  { id: 'school', name: 'School' },
  { id: 'college', name: 'College' },
  { id: 'university', name: 'University' },
] as const;

export const DEVICES = [
  { id: 'mobile', name: 'Mobile', blurb: 'Smartphones & tablets' },
  { id: 'laptop', name: 'Laptop', blurb: 'All brands & MacBooks' },
  { id: 'desktop', name: 'Desktop', blurb: 'PCs, builds & upgrades' },
] as const;

/** Colour of the drawing on each category tile. */
export const CATEGORY_HEX: Record<string, string> = {
  headphones: '#24302a', chargers: '#eceee9', cables: '#d9622a', 'power-banks': '#2f3a36', earbuds: '#e9ebe6', speakers: '#d9622a',
  'table-lights': '#24553a', 'smart-watches': '#2a5a36', 'cases-glass': '#b9794a', 'keyboards-mice': '#39433e', 'maker-kits': '#2f3a36', gadgets: '#e8a6b1',
};
