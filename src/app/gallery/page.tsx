import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import GalleryClient from '@/components/GalleryClient';
import { getCachedGallery } from '@/lib/gallery';

export const revalidate = 300;

export default async function GalleryPage() {
  const items = await getCachedGallery();

  return (
    <>
      <Navbar />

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
          <h1 className="page-header-title">Our Event Gallery</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
            Capturing moments, creating memories. Explore our finest work.
          </p>
        </div>
      </header>

      <GalleryClient initialItems={items} />

      <Footer />
    </>
  );
}
