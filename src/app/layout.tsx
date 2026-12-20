import type { Metadata } from 'next';
import { Fraunces, Hind_Siliguri, Poppins } from 'next/font/google';
import { MotionConfig } from 'motion/react';
import { CartProvider } from '@/components/cart-provider';
import { CartDrawer } from '@/components/cart-drawer';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { FloatingDock } from '@/components/floating-dock';
import { getUser } from '@/lib/auth';
import { isPreview } from '@/lib/preview';
import { publicUrl } from '@/lib/site-url';
import { SHOP } from '@/lib/utils';
import { freeOver } from '@/lib/codes';
import './globals.css';

const fraunces = Fraunces({ variable: '--font-fraunces', subsets: ['latin'], axes: ['opsz', 'SOFT'] });
const poppins = Poppins({ variable: '--font-poppins', subsets: ['latin'], weight: ['400', '500', '600', '700'] });
const bangla = Hind_Siliguri({ variable: '--font-bangla', subsets: ['bengali'], weight: ['400', '600'] });

export const metadata: Metadata = {
  metadataBase: new URL(publicUrl()),
  title: { default: 'Tech Forest — Accessories, Servicing & Student Projects', template: '%s · Tech Forest' },
  description: 'Mobile accessories and gadgets, mobile/laptop/desktop servicing with home pickup, and project building for students — Chattogram.',
  icons: { icon: '/images/logo.webp' },
};

// every page reads the session and live stock, so render per request
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const user = await getUser();
  return (
    <html lang="en" className={`${fraunces.variable} ${poppins.variable} ${bangla.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <MotionConfig reducedMotion="user">
          <CartProvider member={!!user}>
            {isPreview && <p className="bg-amber px-4 py-1.5 text-center text-xs font-medium text-bark-deep">Preview site: orders, bookings and accounts are not saved yet.</p>}
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer freeOver={freeOver()} />
            <FloatingDock
              whatsapp={SHOP.whatsapp.replace(/\D/g, '')}
            />
          </CartProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
