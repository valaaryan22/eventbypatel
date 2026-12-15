import type { Metadata } from 'next';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ServicesClient from '@/components/ServicesClient';
import { getCachedServices } from '@/lib/services';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Event & Wedding Decoration Services in Ahmedabad',
  description:
    'Explore wedding planning, corporate events, birthday decoration, baby shower, Kanku Pagla, and home decor services in Ahmedabad.',
  alternates: {
    canonical: '/services',
  },
  openGraph: {
    title: "Event & Wedding Decoration Services in Ahmedabad | Event's By Patel",
    description:
      'Book luxury wedding, corporate, birthday, baby shower, and traditional ceremony decorations in Ahmedabad.',
    url: '/services',
  },
};

export default async function ServicesPage() {
  const services = await getCachedServices();

  return (
    <>
      <Navbar />

      <main id="main-content">
      <header
        className="section hero-services"
        style={{
          position: 'relative',
          overflow: 'hidden',
          color: '#fff',
          padding: '150px 0',
          textAlign: 'center',
          minHeight: '50vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image
          src="/images/services-hero.webp"
          alt="Event's By Patel Premium Services"
          fill
          priority
          sizes="100vw"
          style={{ objectFit: 'cover', objectPosition: 'center', zIndex: 0 }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1,
          }}
        />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <h1 className="page-header-title">Our Premium Services in Ahmedabad</h1>
          <p style={{ fontSize: '1.2rem' }}>
            Choose from our wide range of wedding, corporate, and celebration decoration services across Ahmedabad.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <h2 className="sr-only">Available Event Services in Ahmedabad</h2>
          <ServicesClient services={services} />
        </div>
      </section>
      </main>

      <Footer />
    </>
  );
}
