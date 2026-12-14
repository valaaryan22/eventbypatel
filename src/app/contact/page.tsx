'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';

export default function ContactPage() {
  return (
    <>
      <Navbar />

      <div className="container section" style={{ paddingTop: '140px' }}>
        <h2 className="section-title">Get in Touch</h2>
        <div
          className="contact-wrapper"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '50px', justifyContent: 'center' }}
        >
          <div className="contact-info contact-info-text" style={{ flex: 1, minWidth: '250px' }}>
            <h3>Contact Information</h3>
            <p style={{ marginBottom: '20px' }}>
              Feel free to reach out to us for any inquiries or bookings.
            </p>

            <div className="contact-info-row">
              <i
                className="fas fa-map-marker-alt"
                style={{
                  color: 'var(--primary-color)',
                  width: '30px',
                  textAlign: 'center',
                  marginRight: '15px',
                  fontSize: '1.25rem',
                }}
              ></i>
              <span>Arise flours Gota</span>
            </div>
            <div className="contact-info-row">
              <i
                className="fas fa-phone-alt"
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
                Event’s.by_patel
              </a>
            </div>

            <div style={{ marginTop: '35px' }}>
              <h3 style={{ marginBottom: '15px' }}>Owner</h3>
              <div className="contact-info-row">
                <i
                  className="fas fa-user-circle"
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
            <h3 className="contact-form-heading">Send us a message</h3>
            <ContactForm includePhone={false} messageRows={5} />
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
