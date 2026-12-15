import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReviewsClient from '@/components/ReviewsClient';
import { getCachedReviews } from '@/lib/reviews';

export const revalidate = 300;

export default async function ReviewsPage() {
  const reviews = await getCachedReviews();

  return (
    <>
      <Navbar />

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
          <h1 className="page-header-title">Client Reviews</h1>
          <p style={{ fontSize: '1.15rem', opacity: 0.92 }}>
            Read verified event experiences or share your own review with us.
          </p>
        </div>
      </header>

      <ReviewsClient initialReviews={reviews} />

      <Footer />
    </>
  );
}
