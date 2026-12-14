'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomeHighlights from '@/components/HomeHighlights';
import ContactForm from '@/components/ContactForm';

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

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const cards = document.querySelectorAll('.service-home-card');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-show');
            obs.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: '0px', threshold: 0.05 }
    );

    cards.forEach((card, index) => {
      const el = card as HTMLElement;
      el.style.transitionDelay = `${index * 0.1}s`;
      observer.observe(card);
      setTimeout(() => {
        el.style.transitionDelay = '0s';
      }, 1000 + index * 100);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar transparent />

      <header className="hero premium-hero">
        <div className="hero-bg-slider">
          <div
            className="hero-bg-slide"
            style={{ animationDelay: '0s', backgroundImage: "url('/images/wedding/img1.jpeg')" }}
          ></div>
          <div
            className="hero-bg-slide"
            style={{ animationDelay: '5s', backgroundImage: "url('/images/wedding/img3.jpeg')" }}
          ></div>
        </div>
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1 className="hero-premium-title">
            Make Your Event
            <br />
            <span className="highlight-text">Unforgettable</span>
          </h1>
          <p className="hero-premium-subtitle">
            We specialize in premium wedding aesthetics that reflect your unique love story.
            <br />
            Discover how we can make your dream wedding a reality.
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
              <div
                key={svc.title}
                className="service-home-card"
                onClick={() => router.push('/services')}
              >
                <div className="service-home-img-container">
                  <img src={svc.image} alt={svc.alt} className="service-home-img" />
                </div>
                <div className="service-home-content">
                  <div className="service-home-icon">
                    <i className={svc.icon}></i>
                  </div>
                  <h3>{svc.title}</h3>
                  <p>{svc.description}</p>
                </div>
              </div>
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
              <div
                key={item.title}
                className="feature-card"
                onClick={() => router.push(`/gallery?filter=${item.filter}`)}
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
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-home-section">
        <div className="container">
          <h2 className="section-title">Get in Touch</h2>
          <div className="contact-home-wrapper">
            <div className="contact-home-info">
              <h3>Contact Information</h3>
              <p>Have an event in mind? Let&apos;s discuss how we can make it unforgettable.</p>
              <div className="contact-detail">
                <i className="fas fa-map-marker-alt"></i>
                <span>Arise flours Gota, Ahmedabad</span>
              </div>
              <div className="contact-detail">
                <i className="fas fa-phone-alt"></i>
                <span>
                  <a href="tel:+916351985104" style={{ color: 'inherit' }}>
                    +91 6351985104
                  </a>
                </span>
              </div>
              <div className="contact-detail">
                <i className="fas fa-envelope"></i>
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

      <Footer />
    </>
  );
}
