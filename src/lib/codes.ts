import { randomBytes } from 'node:crypto';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/** Short human-friendly codes like TF-7KQ2M9XA (no 0/O/1/I). */
export function makeCode(prefix: string, len = 8) {
  const b = randomBytes(len);
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHA[b[i] % ALPHA.length];
  return `${prefix}-${s}`;
}
const SHOP_DISTRICT = process.env.NEXT_PUBLIC_SHOP_DISTRICT || 'Chattogram';
export const feeInside = () => Number(process.env.DELIVERY_FEE_INSIDE ?? process.env.DELIVERY_FEE ?? 80);
export const feeOutside = () => Number(process.env.DELIVERY_FEE_OUTSIDE ?? 130);
export const freeOver = () => Number(process.env.FREE_DELIVERY_OVER ?? 5000);
export const pickupFee = () => Number(process.env.PICKUP_FEE ?? 150);
export const isInside = (district: string) => district.trim().toLowerCase() === SHOP_DISTRICT.toLowerCase();
export function shippingFor(subtotal: number, method: 'delivery' | 'pickup', district = '') {
  if (method === 'pickup' || subtotal >= freeOver()) return 0;
  return isInside(district) ? feeInside() : feeOutside();
}
/** Delivery facts shown on product pages and checkout. */
export function deliveryInfo() {
  return { district: SHOP_DISTRICT, inside: feeInside(), outside: feeOutside(), freeOver: freeOver(), pickupFee: pickupFee() };
}
