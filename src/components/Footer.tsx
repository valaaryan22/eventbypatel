import Link from 'next/link';
import Image from 'next/image';

interface FooterProps {
  showCreatorCredit?: boolean;
}

export default function Footer({ showCreatorCredit = false }: FooterProps) {
  return (
    <footer className="footer" style={{ paddingTop: '30px', paddingBottom: '15px' }}>
      <div
        className="container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
        }}
      >
        <div className="footer-column" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' }}>
            <Image
              src="/images/logo.jpeg"
              alt="Event's By Patel Logo"
              width={45}
              height={45}
              style={{
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                border: '2px solid var(--primary-color)',
                objectFit: 'cover',
              }}
            />
            <h3 style={{ fontSize: '1.25rem', margin: 0, color: '#fff' }}>Event&apos;s By Patel</h3>
          </div>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.4, color: 'rgba(255,255,255,0.7)', margin: 0 }}>
            We specialize in turning your dream events into reality. From luxury weddings to exclusive corporate
            gatherings, we ensure every detail is absolutely perfect.
          </p>
          <div style={{ marginTop: '5px' }}>
            <h4 style={{ fontSize: '0.95rem', color: '#fff', marginBottom: '4px' }}>Managed By</h4>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', fontWeight: 500, margin: 0 }}>
              <i className="fas fa-user-circle" style={{ color: 'var(--primary-color)', marginRight: '6px' }}></i> Mahi
              Patel
            </p>
          </div>
        </div>

        <div className="footer-column">
          <h4 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Quick Links</h4>
          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '0.9rem',
            }}
          >
            <li>
              <Link href="/" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: '0.3s' }}>
                <i className="fas fa-angle-right" style={{ marginRight: '6px', color: 'var(--primary-color)' }}></i>
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/services"
                style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: '0.3s' }}
              >
                <i className="fas fa-angle-right" style={{ marginRight: '6px', color: 'var(--primary-color)' }}></i>
                Services
              </Link>
            </li>
            <li>
              <Link
                href="/gallery"
                style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: '0.3s' }}
              >
                <i className="fas fa-angle-right" style={{ marginRight: '6px', color: 'var(--primary-color)' }}></i>
                Gallery
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: '0.3s' }}
              >
                <i className="fas fa-angle-right" style={{ marginRight: '6px', color: 'var(--primary-color)' }}></i>
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-column">
          <h4 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Contact Us</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            <p style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: 'rgba(255,255,255,0.7)', margin: 0 }}>
              <i className="fas fa-map-marker-alt" style={{ marginTop: '4px', color: 'var(--primary-color)', width: '14px' }}></i>
              <span style={{ lineHeight: 1.4 }}>
                Arise flours Gota, <br />
                Ahmedabad, Gujarat
              </span>
            </p>
            <p style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'rgba(255,255,255,0.7)', margin: 0 }}>
              <i className="fas fa-phone-alt" style={{ color: 'var(--primary-color)', width: '14px' }}></i>
              <a href="tel:+916351985104" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>
                +91 6351985104
              </a>
            </p>
            <p style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'rgba(255,255,255,0.7)', margin: 0 }}>
              <i className="fas fa-envelope" style={{ color: 'var(--primary-color)', width: '14px' }}></i>
              <a href="mailto:eventsbypatel88@gmail.com" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>
                eventsbypatel88@gmail.com
              </a>
            </p>
          </div>
        </div>

        <div className="footer-column">
          <h4 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Follow Us</h4>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', lineHeight: 1.4, marginBottom: '10px' }}>
            Stay updated with our latest luxury events and magical moments.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <a
              href="https://www.instagram.com/events.by_patel?igsh=MWVzamN3Nml4Y3Jrcw%3D%3D&utm_source=qr"
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 16px',
                height: '35px',
                borderRadius: '20px',
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '0.9rem',
                fontFamily: 'inherit',
                fontWeight: 500,
                textDecoration: 'none',
                transition: '0.3s',
              }}
            >
              <i className="fab fa-instagram" style={{ fontSize: '1.1rem' }}></i>
              <span style={{ marginLeft: '8px' }}>@events.by_patel</span>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom" style={{ textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', marginBottom: '3px' }}>
          &copy; 2026 Event&apos;s By Patel. All Rights Reserved.
        </p>
        {showCreatorCredit && (
          <p style={{ fontSize: '0.8rem', color: '#cbd5e1', fontWeight: 500, margin: 0 }}>
            Created by Dhruvi Patel
          </p>
        )}
      </div>
    </footer>
  );
}
