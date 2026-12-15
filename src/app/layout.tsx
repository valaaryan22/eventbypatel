import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const SITE_URL = 'https://www.eventsbypatel.com';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f172a',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Event's By Patel | Best Event Planner & Wedding Decorator in Ahmedabad",
    template: "%s | Event's By Patel - Ahmedabad",
  },
  description:
    "Event's By Patel is a premier event planner & wedding decorator in Ahmedabad. Luxury wedding, birthday, baby shower & corporate event decor.",
  keywords: [
    'event planner in ahmedabad',
    'wedding decoration ahmedabad',
    'event management ahmedabad',
    'best decorators in ahmedabad',
    'marriage decoration ahmedabad',
    'birthday party decoration ahmedabad',
    'baby shower decoration ahmedabad',
    'corporate event planner ahmedabad',
    'gota event decorator',
    'kanku pagla decoration ahmedabad',
    'chhatthi pooja decoration',
    "event's by patel",
  ],
  authors: [{ name: "Event's By Patel" }],
  creator: "Event's By Patel",
  publisher: "Event's By Patel",
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/images/logo.jpeg',
    apple: '/images/logo.jpeg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: "Event's By Patel",
    title: "Event's By Patel | Best Event Planner & Wedding Decorator in Ahmedabad",
    description:
      "Luxury wedding decoration, birthday parties, baby showers, corporate events, and traditional ceremony setups in Ahmedabad by Event's By Patel.",
    images: [
      {
        url: '/images/logo.jpeg',
        width: 512,
        height: 512,
        alt: "Event's By Patel - Ahmedabad Event Management & Decoration",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Event's By Patel | Event Management & Decoration in Ahmedabad",
    description:
      'Premium wedding, birthday, baby shower, and corporate event decoration services in Ahmedabad.',
    images: ['/images/logo.jpeg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const LOCAL_BUSINESS_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'EventPlanner',
  name: "Event's By Patel",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.jpeg`,
  image: `${SITE_URL}/images/wedding/img1.jpeg`,
  description:
    'Premium wedding decoration, corporate event management, birthday party decor, baby shower, anniversary, and traditional ceremony decoration in Ahmedabad, Gujarat.',
  telephone: '+91-6351985104',
  email: 'eventsbypatel88@gmail.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Arise Flours, Gota',
    addressLocality: 'Ahmedabad',
    addressRegion: 'Gujarat',
    addressCountry: 'IN',
  },
  areaServed: {
    '@type': 'City',
    name: 'Ahmedabad',
  },
  sameAs: [
    'https://www.instagram.com/events.by_patel?igsh=MWVzamN3Nml4Y3Jrcw%3D%3D&utm_source=qr',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(LOCAL_BUSINESS_JSON_LD) }}
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
