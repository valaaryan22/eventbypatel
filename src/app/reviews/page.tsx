import type { Metadata } from 'next';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReviewsClient from '@/components/ReviewsClient';

export const metadata: Metadata = {
  title: 'Share Your Event Review in Ahmedabad',
  description:
    "Leave feedback and rate your wedding, birthday, baby shower, or corporate event experience with Event's By Patel in Ahmedabad.",
  alternates: {
    canonical: '/reviews',
  },
};

export default function ReviewsPage() {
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
          padding: '130px 0 110px',
          textAlign: 'center',
        }}
      >
        <Image
          src="/images/services-hero.webp"
          alt="Client Reviews"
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
            background: 'rgba(15, 23, 42, 0.65)',
            zIndex: 1,
          }}
        />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <h1 className="page-header-title">Share Your Review</h1>
          <p style={{ fontSize: '1.15rem', opacity: 0.92 }}>
            Tell us about your celebration with Event&apos;s By Patel.
          </p>
        </div>
      </header>

      <ReviewsClient />
      </main>

      <Footer />
    </>
  );
}
