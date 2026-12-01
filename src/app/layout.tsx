import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { CartProvider } from '@/context/CartContext';
import { WhatsAppProvider } from '@/context/WhatsAppContext';
import { CatalogProvider } from '@/context/CatalogContext';
import SiteChrome from '@/components/SiteChrome';
import { getPublicCatalog } from '@/lib/catalog/store';

// Catalog is edited from /admin, so render per request instead of at build time.
export const dynamic = 'force-dynamic';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nas Tech | Gaming Consoles, Laptops, Game Installs & Repairs — Sawaba, Kumasi',
  description: 'Nas Tech Ghana (Sawaba, near St. Patrick Hotel, Kumasi): Buy Xbox & PS5 consoles, gaming laptops, game discs, and parts. In-person game installation and console/laptop repairs.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const catalog = await getPublicCatalog();

  return (
    <html lang="en">
      <body className={`${montserrat.className} ${montserrat.variable} font-sans min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white overflow-x-hidden`}>
        <ThemeProvider>
          <WhatsAppProvider>
            <CartProvider>
              <CatalogProvider products={catalog.products} games={catalog.games}>
                <SiteChrome>{children}</SiteChrome>
              </CatalogProvider>
            </CartProvider>
          </WhatsAppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
