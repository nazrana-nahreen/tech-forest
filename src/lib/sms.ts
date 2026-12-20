import 'server-only';

export const smsConfigured = () => !!process.env.SMS_PROVIDER;

/**
 * Sends one SMS. Providers are picked with SMS_PROVIDER:
 *  - bulksmsbd: bulksmsbd.net HTTP API (SMS_API_KEY, SMS_SENDER_ID)
 *  - http: any gateway with a GET URL template in SMS_API_URL using {to} and {message}
 * Without a provider nothing is sent (development only — callers show the code on screen).
 */
export async function sendSms(to: string, message: string): Promise<void> {
  const provider = process.env.SMS_PROVIDER;
  const number = '88' + to.replace(/^\+?88/, '');
  if (!provider) {
    if (process.env.NODE_ENV === 'production') throw new Error('SMS is not configured.');
    console.info(`[sms:dev] to ${to}: ${message}`);
    return;
  }
  let url: string;
  if (provider === 'bulksmsbd') {
    const q = new URLSearchParams({ api_key: process.env.SMS_API_KEY ?? '', type: 'text', number, senderid: process.env.SMS_SENDER_ID ?? '', message });
    url = `http://bulksmsbd.net/api/smsapi?${q}`;
  } else if (provider === 'http' && process.env.SMS_API_URL) {
    url = process.env.SMS_API_URL.replace('{to}', encodeURIComponent(number)).replace('{message}', encodeURIComponent(message));
  } else {
    throw new Error('Unknown SMS_PROVIDER');
  }
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw new Error(`SMS gateway error ${res.status}`);
}
