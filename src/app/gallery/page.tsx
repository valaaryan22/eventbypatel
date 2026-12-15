import type { Metadata } from 'next';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import GalleryClient from '@/components/GalleryClient';
import { getCachedGallery } from '@/lib/gallery';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Event & Wedding Decoration Gallery in Ahmedabad',
  description:
    'Browse real wedding mandaps, corporate events, birthday themes, baby showers, and Kanku Pagla decorations crafted in Ahmedabad.',
  alternates: {
    canonical: '/gallery',
  },
  openGraph: {
    title: "Event & Wedding Decoration Gallery | Event's By Patel - Ahmedabad",
    description:
      'Explore our portfolio of wedding, birthday, baby shower, and corporate event decorations across Ahmedabad.',
    url: '/gallery',
  },
};

export default async function GalleryPage() {
  const items = await getCachedGallery();

  return (
    <>
      <Navbar />

      <main id="main-content">
      <header
        className="section"
        style={{
          position: 'relative',
          overflow: 'hidden',
          color: '#fff',
          padding: '120px 0',
          textAlign: 'center',
        }}
      >
        <Image
          src="/images/gallery-hero.webp"
          alt="Event's By Patel Gallery"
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
          <h1 className="page-header-title">Our Ahmedabad Event Gallery</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
            Capturing moments, creating memories across Ahmedabad. Explore our finest decoration work.
          </p>
        </div>
      </header>

      <GalleryClient initialItems={items} />
      </main>

      <Footer />
    </>
  );
}
