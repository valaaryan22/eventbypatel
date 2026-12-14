import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Event's By Patel - Premium Event Management & Decoration in Ahmedabad",
  description:
    "Event's By Patel offers premium event management and decoration services in Ahmedabad. We specialize in wedding decoration, marriage decoration, birthday parties, baby showers, and corporate events.",
  keywords:
    "ahmedabad event, ahmedabad event planner, event management ahmedabad, wedding decoration ahmedabad, marriage decoration ahmedabad, birthday party decoration, baby shower, corporate events, event's by patel, best decorators in ahmedabad",
  authors: [{ name: "Event's By Patel" }],
  icons: {
    icon: '/images/logo.jpeg',
  },
  openGraph: {
    type: 'website',
    url: 'https://www.eventsbypatel.com/',
    title: "Event's By Patel - Premium Event Management & Decoration in Ahmedabad",
    description:
      "Discover premium wedding and event decoration services in Ahmedabad with Event's By Patel. We bring your dream events to life.",
    images: ['https://www.eventsbypatel.com/images/logo.jpeg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
