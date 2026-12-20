'use client';
import Script from 'next/script';

const KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Cloudflare Turnstile bot check. Adds a hidden "cf-turnstile-response" field to the form. Hidden when not configured. */
export function Turnstile() {
  if (!KEY) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div className="cf-turnstile min-h-[65px]" data-sitekey={KEY} data-theme="light" data-size="flexible" />
    </>
  );
}
