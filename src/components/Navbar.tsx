'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import SaveContactModal from './SaveContactModal';

interface NavbarProps {
  transparent?: boolean;
  showAuthMenu?: boolean;
}

export default function Navbar({ transparent = false, showAuthMenu = false }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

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

  useEffect(() => {
    if (showAuthMenu && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      setHasToken(Boolean(token));
      setIsAdmin(role === 'admin');
    }
  }, [showAuthMenu]);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    window.location.href = '/';
  };

  const navClass = transparent
    ? `navbar ${scrolled ? 'scrolled' : 'navbar-transparent'}`
    : 'navbar';

  return (
    <>
      <nav className={navClass} id="navbar">
        <div className="container">
          <Link href="/" className="logo">
            <img src="/images/logo.jpeg" alt="Event's by Patel" className="logo-img" />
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

          {showAuthMenu && (
            <div className="nav-auth">
              {hasToken ? (
                <div className="profile-menu">
                  <div
                    className="profile-icon"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                  >
                    <i className="fas fa-user-circle"></i> Profile
                  </div>
                  <div
                    id="profileDropdown"
                    className={`dropdown-content ${dropdownOpen ? 'show' : ''}`}
                  >
                    <Link href={isAdmin ? '/admin' : '/dashboard'}>
                      <i className="fas fa-columns"></i> {isAdmin ? 'Admin Panel' : 'Dashboard'}
                    </Link>
                    <a href="#" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt"></i> Logout
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <Link href="/login" className="btn">Login</Link>
                  <Link href="/login#register" className="btn btn-secondary">Register</Link>
                </>
              )}
            </div>
          )}
        </div>
      </nav>

      <SaveContactModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
