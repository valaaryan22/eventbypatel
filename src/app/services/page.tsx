import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ServicesClient from '@/components/ServicesClient';
import { getCachedServices } from '@/lib/services';

export const revalidate = 300;

export default async function ServicesPage() {
  const services = await getCachedServices();

  return (
    <>
      <Navbar />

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
          <h1 className="page-header-title">Our Premium Services</h1>
          <p style={{ fontSize: '1.2rem' }}>
            Choose from our wide range of event planning and decoration services.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <ServicesClient services={services} />
        </div>
      </section>

      <Footer />
    </>
  );
}
