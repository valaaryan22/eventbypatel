'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const HIGHLIGHT_IMAGES = [
  { src: '/images/wedding/img5.jpeg', alt: 'Wedding' },
  { src: '/images/wedding/img6.jpeg', alt: 'Birthday' },
  { src: '/images/wedding/img8.jpeg', alt: 'Baby Shower' },
  { src: '/images/wedding/img14.jpeg', alt: 'Wedding Decoration' },
  { src: '/images/baby-shower/img25.jpeg', alt: 'Birthday Cake' },
  { src: '/images/birthday/img31.jpeg', alt: 'Baby Shower Theme' },
  { src: '/images/anniversery/img27.jpeg', alt: 'Wedding Event' },
  { src: '/images/baby-shower/img18.jpeg', alt: 'Celebration' },
  { src: '/images/wedding/img1.jpeg', alt: 'Highlights' },
  { src: '/images/corporate/img32.jpeg', alt: 'Highlights' },
  { src: '/images/baby-shower/img22.jpeg', alt: 'Highlights' },
  { src: '/images/corporate/img36.jpeg', alt: 'Highlights' },
  { src: '/images/birthday/img28.jpeg', alt: 'Highlights' },
  { src: '/images/wedding/img10.jpeg', alt: 'Highlights' },
  { src: '/images/corporate/img34.jpeg', alt: 'Highlights' },
  { src: '/images/wedding/img4.jpeg', alt: 'Highlights' },
  { src: '/images/baby-shower/img23.jpeg', alt: 'Highlights' },
  { src: '/images/corporate/img37.jpeg', alt: 'Highlights' },
];

export default function HomeHighlights() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isHoveringRef = useRef(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const el = scrollRef.current;
      if (!el || isHoveringRef.current || window.innerWidth <= 768) return;
      const firstItem = el.querySelector('.gallery-scroll-item') as HTMLElement | null;
      if (!firstItem) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= maxScroll - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: firstItem.offsetWidth + 20, behavior: 'smooth' });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % HIGHLIGHT_IMAGES.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + HIGHLIGHT_IMAGES.length) % HIGHLIGHT_IMAGES.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex]);

  const scrollByCard = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const firstItem = el.querySelector('.gallery-scroll-item') as HTMLElement | null;
    const step = (firstItem ? firstItem.offsetWidth : 320) + 20;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <>
      <section className="gallery-scroll-section">
        <h2 className="gallery-scroll-title">Our Event Highlights</h2>
        <div className="gallery-scroll-wrapper">
          <button
            className="gallery-nav-btn gallery-prev"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous highlight"
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <div
            ref={scrollRef}
            className="gallery-scroll-container"
            onMouseEnter={() => {
              isHoveringRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveringRef.current = false;
            }}
            onTouchStart={() => {
              isHoveringRef.current = true;
            }}
            onTouchEnd={() => {
              setTimeout(() => {
                isHoveringRef.current = false;
              }, 2000);
            }}
          >
            {HIGHLIGHT_IMAGES.map((img, idx) => (
              <div
                key={idx}
                className="gallery-scroll-item"
                role="button"
                tabIndex={0}
                aria-label={`View ${img.alt} highlight image`}
                style={{ cursor: 'pointer' }}
                onClick={() => setLightboxIndex(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxIndex(idx);
                  }
                }}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 768px) 80vw, 320px"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="gallery-nav-btn gallery-next"
            onClick={() => scrollByCard(1)}
            aria-label="Next highlight"
          >
            <i className="fas fa-chevron-right" aria-hidden="true"></i>
          </button>
        </div>
      </section>

      <div
        className={`lightbox ${lightboxIndex !== null ? 'active' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Event highlight preview"
        onClick={(e) => {
          if (e.target === e.currentTarget) setLightboxIndex(null);
        }}
      >
        <button
          type="button"
          className="lightbox-nav lightbox-prev"
          aria-label="Previous image"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIndex((prev) =>
              prev === null
                ? null
                : (prev - 1 + HIGHLIGHT_IMAGES.length) % HIGHLIGHT_IMAGES.length
            );
          }}
        >
          <i className="fas fa-chevron-left" aria-hidden="true"></i>
        </button>
        <div className="lightbox-content">
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close image preview"
            onClick={() => setLightboxIndex(null)}
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>
          {lightboxIndex !== null && (
            <img
              src={HIGHLIGHT_IMAGES[lightboxIndex].src}
              alt={HIGHLIGHT_IMAGES[lightboxIndex].alt}
              className="lightbox-img"
            />
          )}
        </div>
        <button
          type="button"
          className="lightbox-nav lightbox-next"
          aria-label="Next image"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIndex((prev) =>
              prev === null ? null : (prev + 1) % HIGHLIGHT_IMAGES.length
            );
          }}
        >
          <i className="fas fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
    </>
  );
}
