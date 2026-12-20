import { publicUrl } from './site-url';
import 'server-only';

/** SSLCommerz (bKash, Nagad, Rocket, cards). Enabled only when store credentials are set. */
const sandbox = () => (process.env.SSLCOMMERZ_SANDBOX ?? 'true') !== 'false';
const base = () => (sandbox() ? 'https://sandbox.sslcommerz.com' : 'https://securepay.sslcommerz.com');
export const onlinePaymentEnabled = () => !!(process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWORD);
export const siteUrl = () => publicUrl();

export async function initPayment(o: {
  tranId: string; total: number; code: string; name: string; email: string; phone: string; address: string; city: string; items: number;
}): Promise<string> {
  const body = new URLSearchParams({
    store_id: process.env.SSLCOMMERZ_STORE_ID!, store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD!,
    total_amount: String(o.total), currency: 'BDT', tran_id: o.tranId,
    success_url: `${siteUrl()}/api/payment/success`, fail_url: `${siteUrl()}/api/payment/fail`,
    cancel_url: `${siteUrl()}/api/payment/cancel`, ipn_url: `${siteUrl()}/api/payment/ipn`,
    cus_name: o.name, cus_email: o.email, cus_phone: o.phone, cus_add1: o.address, cus_city: o.city, cus_country: 'Bangladesh',
    shipping_method: 'Courier', ship_name: o.name, ship_add1: o.address, ship_city: o.city, ship_country: 'Bangladesh', ship_postcode: '1000',
    num_of_item: String(o.items), product_name: `Tech Forest order ${o.code}`, product_category: 'Electronics', product_profile: 'physical-goods',
    value_a: o.code,
  });
  const res = await fetch(`${base()}/gwprocess/v4/api.php`, { method: 'POST', body, cache: 'no-store' });
  const data = (await res.json()) as { status?: string; GatewayPageURL?: string; failedreason?: string };
  if (data.status !== 'SUCCESS' || !data.GatewayPageURL) throw new Error(data.failedreason || 'Payment gateway unavailable');
  return data.GatewayPageURL;
}

export async function validatePayment(valId: string) {
  const u = new URL(`${base()}/validator/api/validationserverAPI.php`);
  u.search = new URLSearchParams({ val_id: valId, store_id: process.env.SSLCOMMERZ_STORE_ID!, store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD!, format: 'json', v: '1' }).toString();
  const res = await fetch(u, { cache: 'no-store' });
  return (await res.json()) as { status?: string; tran_id?: string; amount?: string; currency?: string; val_id?: string };
}
