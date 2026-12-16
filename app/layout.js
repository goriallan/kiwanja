import { Barlow_Condensed, Inter } from 'next/font/google';
import './globals.css';
import { Header, Footer } from '@/components/ui';

const display = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-display' });
const body = Inter({ subsets: ['latin'], variable: '--font-body' });

const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(site),
  title: { default: 'Kiwanja — African football, closer to home', template: '%s · Kiwanja' },
  description: 'Follow African football with local league fixtures, live scores, results and official highlights from across the continent.',
  openGraph: { title: 'Kiwanja — African football, closer to home', description: 'Local leagues. Continental nights. Follow African football on Kiwanja.', type: 'website' },
};

export const viewport = { themeColor: '#0B0D10' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#content" className="skip">Skip to content</a>
        <Header />
        <main id="content" className="wrap main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
