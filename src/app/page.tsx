import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomeHighlights from '@/components/HomeHighlights';
import HomeReviewsSection from '@/components/HomeReviewsSection';
import ContactForm from '@/components/ContactForm';
import HomeServiceReveal from '@/components/HomeServiceReveal';
import { getCachedReviews } from '@/lib/reviews';

export const revalidate = 300;

const HERO_SLIDES = [
  { src: '/images/wedding/img1.jpeg', alt: 'Luxury Wedding Decoration', delay: '0s', priority: true },
  { src: '/images/wedding/img3.jpeg', alt: 'Elegant Event Stage Setup', delay: '5s', priority: false },
];

const FEATURED_SERVICES = [
  {
    title: 'Wedding Planning',
    description: 'Complete wedding management from venue selection to grand reception.',
    image: '/images/wedding/img4.jpeg',
    alt: 'Wedding',
    icon: 'fas fa-glass-cheers',
  },
  {
    title: 'Birthday Parties',
    description: 'Vibrant and fun themes for kids and adults alike.',
    image: '/images/birthday/img28.jpeg',
    alt: 'Birthday',
    icon: 'fas fa-birthday-cake',
  },
  {
    title: 'Corporate Events',
    description: 'Professional setups for conferences, meetings, and galas.',
    image: '/images/corporate/img35.jpeg',
    alt: 'Corporate',
    icon: 'fas fa-briefcase',
  },
  {
    title: 'Baby Shower',
    description: 'Adorable decorations to welcome your little bundle of joy.',
    image: '/images/baby-shower/img20.jpeg',
    alt: 'Baby Shower',
    icon: 'fas fa-baby-carriage',
  },
  {
    title: 'Anniversary',
    description: 'Romantic settings to celebrate your love story.',
    image: '/images/anniversery/img27.jpeg',
    alt: 'Anniversary',
    icon: 'fas fa-heart',
  },
  {
    title: 'Home Decor',
    description: 'Transform your home for greetings and festivals.',
    image: '/images/home-decor-welcome/img78.jpeg',
    alt: 'Home Decor',
    icon: 'fas fa-home',
  },
];

const EXPERTISE_ITEMS = [
  {
    title: 'Weddings',
    description: 'Elegant and dream-like decorations for your special day.',
    icon: 'fas fa-glass-cheers fa-2x',
    filter: 'wedding',
  },
  {
    title: 'Birthdays',
    description: 'Fun and vibrant themes for all ages.',
    icon: 'fas fa-birthday-cake fa-2x',
    filter: 'birthday',
  },
  {
    title: 'Corporate',
    description: 'Professional and sleek setups for business events.',
    icon: 'fas fa-briefcase fa-2x',
    filter: 'corporate',
  },
  {
    title: 'Baby Shower',
    description: 'Celebrate the new arrival with adorable themes.',
    icon: 'fas fa-baby-carriage fa-2x',
    filter: 'baby-shower',
  },
  {
    title: 'Anniversary',
    description: 'Romantic settings to celebrate your timeless bond.',
    icon: 'fas fa-heart fa-2x',
    filter: 'anniversary',
  },
  {
    title: 'Home Decor',
    description: 'Transform your home for festivals and gatherings.',
    icon: 'fas fa-home fa-2x',
    filter: 'home-decor',
  },
];

export default async function HomePage() {
  const reviews = await getCachedReviews();

  return (
    <>
      <Navbar transparent />
      <HomeServiceReveal />

      <main id="main-content">
      <header className="hero premium-hero">
        <div className="hero-bg-slider">
          {HERO_SLIDES.map((slide) => (
            <div
              key={slide.src}
              className="hero-bg-slide"
              style={{ animationDelay: slide.delay }}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={slide.priority}
                sizes="100vw"
                style={{ objectFit: 'cover', objectPosition: 'center' }}
              />
            </div>
          ))}
        </div>
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1 className="hero-premium-title">
            Make Your Event
            <br />
            <span className="highlight-text">Unforgettable</span>
          </h1>
          <p className="hero-premium-subtitle">
            Premier wedding decoration &amp; event management in Ahmedabad that reflects your unique story.
            <br />
            Discover how we bring unforgettable celebrations to life across Ahmedabad.
          </p>
          <div className="hero-buttons">
            <Link href="/gallery" className="btn btn-premium">
              View Portfolio
            </Link>
            <Link href="/contact" className="btn btn-outline-premium">
              Contact Us
            </Link>
          </div>
        </div>
      </header>

      <section className="services-home-section">
        <div className="container">
          <h2 className="section-title">Featured Services</h2>
          <div className="services-home-grid">
            {FEATURED_SERVICES.map((svc) => (
              <Link
                key={svc.title}
                href="/services"
                className="service-home-card"
                style={{ display: 'block' }}
              >
                <div className="service-home-img-container">
                  <Image
                    src={svc.image}
                    alt={svc.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="service-home-img"
                  />
                </div>
                <div className="service-home-content">
                  <div className="service-home-icon">
                    <i className={svc.icon}></i>
                  </div>
                  <h3>{svc.title}</h3>
                  <p>{svc.description}</p>
                </div>
              </Link>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link href="/services" className="btn">
              View All Services
            </Link>
          </div>
        </div>
      </section>

      <HomeHighlights />

      <section className="section">
        <div className="container">
          <h2 className="section-title">Our Expertise</h2>
          <div className="features-grid">
            {EXPERTISE_ITEMS.map((item) => (
              <Link
                key={item.title}
                href={`/gallery?filter=${item.filter}`}
                className="feature-card"
                style={{ cursor: 'pointer' }}
              >
                <div className="feature-icon-outer">
                  <div className="feature-icon-inner">
                    <i className={item.icon}></i>
                  </div>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <span className="feature-read-more">READ MORE</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <HomeReviewsSection initialReviews={reviews} />

      <section className="contact-home-section">
        <div className="container">
          <h2 className="section-title">Get in Touch</h2>
          <div className="contact-home-wrapper">
            <div className="contact-home-info">
              <h3>Contact Information</h3>
              <p>Have an event in mind? Let&apos;s discuss how we can make it unforgettable.</p>
              <div className="contact-detail">
                <i className="fas fa-map-marker-alt" aria-hidden="true"></i>
                <span>Arise Flours, Gota, Ahmedabad, Gujarat</span>
              </div>
              <div className="contact-detail">
                <i className="fas fa-phone-alt" aria-hidden="true"></i>
                <span>
                  <a href="tel:+916351985104" style={{ color: 'inherit' }}>
                    +91 6351985104
                  </a>
                </span>
              </div>
              <div className="contact-detail">
                <i className="fas fa-envelope" aria-hidden="true"></i>
                <span>
                  <a href="mailto:eventsbypatel88@gmail.com" style={{ color: 'inherit' }}>
                    eventsbypatel88@gmail.com
                  </a>
                </span>
              </div>
            </div>

            <div className="contact-home-form-container">
              <ContactForm className="contact-home-form" includePhone messageRows={4} />
            </div>
          </div>
        </div>
      </section>
      </main>

      <Footer />
    </>
  );
}
