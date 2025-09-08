import { Cairo } from 'next/font/google';
import './globals.css';
import SiteShell from './components/SiteShell';

const cairo = Cairo({ subsets: ['arabic'], weight: ['300','400','500','600','700','800','900'] });

export const metadata = {
  title: 'شياكة | Shayaka',
  description: 'متجر الكتروني فخم',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>
        <link rel="icon" href="/images/logo.svg" type="image/svg+xml" />
        <SiteShell>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
