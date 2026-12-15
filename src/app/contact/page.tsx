import type { Metadata } from 'next';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Event Planner in Gota, Ahmedabad',
  description:
    "Contact Event's By Patel in Gota, Ahmedabad for wedding, corporate, and birthday event decoration inquiries. Call +91 6351985104.",
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: "Contact Event's By Patel | Event Planner in Ahmedabad",
    description:
      'Get in touch with our Ahmedabad event planning & decoration team at Arise Flours, Gota.',
    url: '/contact',
  },
};

export default function ContactPage() {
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
            padding: '130px 0 95px',
            textAlign: 'center',
          }}
        >
          <Image
            src="/images/services-hero.webp"
            alt="Contact Event's By Patel in Ahmedabad"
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
              background: 'rgba(15, 23, 42, 0.68)',
              zIndex: 1,
            }}
          />
          <div className="container" style={{ position: 'relative', zIndex: 2 }}>
            <h1 className="page-header-title">Get in Touch — Ahmedabad</h1>
            <p style={{ fontSize: '1.15rem', opacity: 0.92 }}>
              Planning a wedding, birthday, baby shower, or corporate event in Ahmedabad? Let&apos;s talk.
            </p>
          </div>
        </header>

        <div className="container section">
          <div
            className="contact-wrapper"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '50px', justifyContent: 'center' }}
          >
            <div className="contact-info contact-info-text" style={{ flex: 1, minWidth: '250px' }}>
              <h2>Contact Information</h2>
              <p style={{ marginBottom: '20px' }}>
                Feel free to reach out to us for any inquiries or bookings across Gota, SG Highway,
                Bodakdev, Satellite, and all of Ahmedabad.
              </p>

              <div className="contact-info-row">
                <i
                  className="fas fa-map-marker-alt"
                  aria-hidden="true"
                  style={{
                    color: 'var(--primary-color)',
                    width: '30px',
                    textAlign: 'center',
                    marginRight: '15px',
                    fontSize: '1.25rem',
                  }}
                ></i>
                <span>Arise Flours, Gota, Ahmedabad, Gujarat</span>
              </div>
              <div className="contact-info-row">
                <i
                  className="fas fa-phone-alt"
                  aria-hidden="true"
                  style={{
                    color: 'var(--primary-color)',
                    width: '30px',
                    textAlign: 'center',
                    marginRight: '15px',
                    fontSize: '1.25rem',
                  }}
                ></i>
                <a href="tel:+916351985104">+91 6351985104</a>
              </div>
              <div className="contact-info-row">
                <i
                  className="fas fa-envelope"
                  aria-hidden="true"
                  style={{
                    color: 'var(--primary-color)',
                    width: '30px',
                    textAlign: 'center',
                    marginRight: '15px',
                    fontSize: '1.25rem',
                  }}
                ></i>
                <a href="mailto:eventsbypatel88@gmail.com" style={{ wordBreak: 'break-all' }}>
                  eventsbypatel88@gmail.com
                </a>
              </div>
              <div className="contact-info-row">
                <i
                  className="fab fa-instagram"
                  aria-hidden="true"
                  style={{
                    color: 'var(--primary-color)',
                    width: '30px',
                    textAlign: 'center',
                    marginRight: '15px',
                    fontSize: '1.25rem',
                  }}
                ></i>
                <a
                  href="https://www.instagram.com/events.by_patel?igsh=MWVzamN3Nml4Y3Jrcw%3D%3D&utm_source=qr"
                  target="_blank"
                  rel="noreferrer"
                >
                  @events.by_patel
                </a>
              </div>

              <div style={{ marginTop: '35px' }}>
                <h2 style={{ marginBottom: '15px' }}>Managed By</h2>
                <div className="contact-info-row">
                  <i
                    className="fas fa-user-circle"
                    aria-hidden="true"
                    style={{
                      color: 'var(--primary-color)',
                      width: '30px',
                      textAlign: 'center',
                      marginRight: '15px',
                      fontSize: '1.35rem',
                    }}
                  ></i>
                  <span style={{ fontWeight: 500 }}>Mahi Patel</span>
                </div>
              </div>
            </div>

            <div
              className="contact-form"
              style={{
                flex: 1,
                minWidth: '250px',
                padding: '25px',
                background: '#fff',
                boxShadow: 'var(--shadow-md)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <h2 className="contact-form-heading">Send us a message</h2>
              <ContactForm includePhone={false} messageRows={5} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
