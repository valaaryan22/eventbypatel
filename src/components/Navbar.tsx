'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SaveContactModal from './SaveContactModal';

interface NavbarProps {
  transparent?: boolean;
}

export default function Navbar({ transparent = false }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (transparent) {
      const onScroll = () => {
        setScrolled(window.scrollY > 60);
      };
      onScroll();
      window.addEventListener('scroll', onScroll);
      return () => window.removeEventListener('scroll', onScroll);
    }
  }, [transparent]);

  const navClass = transparent
    ? `navbar ${scrolled ? 'scrolled' : 'navbar-transparent'}`
    : 'navbar';

  return (
    <>
      <nav className={navClass} id="navbar">
        <div className="container">
          <Link href="/" className="logo">
            <Image
              src="/images/logo.jpeg"
              alt="Event's by Patel"
              width={60}
              height={60}
              className="logo-img"
              priority
            />
            <span className="logo-text">Event&apos;s By Patel</span>
          </Link>

          <div
            className="menu-toggle"
            id="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </div>

          <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
            <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/services" onClick={() => setMenuOpen(false)}>Services</Link>
            <Link href="/gallery" onClick={() => setMenuOpen(false)}>Gallery</Link>
            <Link href="/reviews" onClick={() => setMenuOpen(false)}>Reviews</Link>
            <Link href="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
            <a
              href="#"
              className="contact-btn header-save-contact-btn"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
                setModalOpen(true);
              }}
            >
              <i className="fab fa-whatsapp"></i> Contact Us
            </a>
          </div>
        </div>
      </nav>

      <SaveContactModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
