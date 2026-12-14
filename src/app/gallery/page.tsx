'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Api } from '@/lib/apiClient';
import { resolveImageUrl } from '@/lib/imageUtils';

interface RawGalleryItem {
  id: string;
  title?: string | null;
  image_url: string;
}

interface GalleryItem {
  id: string;
  src: string;
  rawSrc: string;
  category: string;
}

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Events' },
  { key: 'liked', label: 'Liked Photos', isLiked: true },
  { key: 'wedding', label: 'Weddings' },
  { key: 'corporate', label: 'Corporate' },
  { key: 'birthday', label: 'Birthdays' },
  { key: 'baby-shower', label: 'Baby Shower' },
  { key: 'anniversary', label: 'Anniversaries' },
  { key: 'home-decor', label: 'Home Decor & Welcome' },
  { key: 'kanku-pagla', label: 'Kanku Pagla' },
  { key: 'engagement-ceremony', label: 'Engagement' },
  { key: 'chhatthi-pooja', label: 'Chhatthi Pooja' },
];

function normalizeCategory(title?: string | null): string {
  let cat = (title || '').toLowerCase().replace(/ /g, '-');
  if (cat.includes('eng')) cat = 'engagement-ceremony';
  if (cat.includes('chatthi') || cat.includes('chhatthi')) cat = 'chhatthi-pooja';
  if (cat.includes('kanku')) cat = 'kanku-pagla';
  if (cat.includes('welcome') || cat.includes('decor')) cat = 'home-decor';
  return cat;
}

function GalleryContent() {
  const searchParams = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'all';

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [likedPhotos, setLikedPhotos] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveFilter(searchParams.get('filter') || 'all');
  }, [searchParams]);

  useEffect(() => {
    async function loadGalleryAndLikes() {
      try {
        const data = await Api.get<RawGalleryItem[]>('/gallery');
        const mapped = (data || []).map((item) => ({
          id: item.id,
          rawSrc: item.image_url,
          src: resolveImageUrl(item.image_url),
          category: normalizeCategory(item.title),
        }));
        setItems(mapped);
      } catch (e) {
        console.error('Failed to fetch gallery images from server', e);
      } finally {
        setLoading(false);
      }

      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (token) {
        try {
          const serverLikes = await Api.get<string[]>('/likes/me', true);
          setLikedPhotos(serverLikes || []);
        } catch {
          const guest = JSON.parse(localStorage.getItem('guestLikedPhotos') || '[]');
          setLikedPhotos(guest);
        }
      } else if (typeof window !== 'undefined') {
        const guest = JSON.parse(localStorage.getItem('guestLikedPhotos') || '[]');
        setLikedPhotos(guest);
      }
    }
    loadGalleryAndLikes();
  }, []);

  const isUrlLiked = (item: GalleryItem) =>
    likedPhotos.includes(item.src) || likedPhotos.includes(item.rawSrc);

  const visibleItems = useMemo(() => {
    if (activeFilter === 'liked') {
      return items.filter(isUrlLiked);
    }
    if (activeFilter === 'all') {
      return items;
    }
    return items.filter((img) => img.category === activeFilter);
  }, [items, activeFilter, likedPhotos]);

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft' && visibleItems.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
      if (e.key === 'ArrowRight' && visibleItems.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, visibleItems.length]);

  const handleToggleLike = async (e: React.MouseEvent, item: GalleryItem) => {
    e.stopPropagation();
    const token = localStorage.getItem('token');
    const targetSrc = item.src;

    if (token) {
      try {
        const res = await Api.post('/likes/toggle', { image_url: targetSrc }, true);
        if (!res.ok) throw new Error('Failed to toggle like');
        setLikedPhotos((prev) =>
          prev.includes(targetSrc) || prev.includes(item.rawSrc)
            ? prev.filter((s) => s !== targetSrc && s !== item.rawSrc)
            : [...prev, targetSrc]
        );
      } catch (err) {
        console.error(err);
        alert('Failed to save like.');
      }
    } else {
      setLikedPhotos((prev) => {
        const updated =
          prev.includes(targetSrc) || prev.includes(item.rawSrc)
            ? prev.filter((s) => s !== targetSrc && s !== item.rawSrc)
            : [...prev, targetSrc];
        localStorage.setItem('guestLikedPhotos', JSON.stringify(updated));
        return updated;
      });
    }
  };

  return (
    <>
      <div className="container section">
        <div className="gallery-filtered-section">
          <div className="gallery-filters">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                className={`gallery-filter-btn ${activeFilter === opt.key ? 'active' : ''}`}
                style={opt.isLiked ? { color: '#ef4444', borderColor: '#ef4444' } : undefined}
                onClick={() => setActiveFilter(opt.key)}
              >
                {opt.isLiked && <i className="fas fa-heart" style={{ marginRight: '6px' }}></i>}
                {opt.label}
              </button>
            ))}
          </div>

          <div className="gallery-filter-grid" style={{ opacity: 1 }}>
            {loading ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#666' }}>
                Loading gallery...
              </p>
            ) : activeFilter === 'liked' && visibleItems.length === 0 ? (
              <p
                style={{
                  gridColumn: '1/-1',
                  textAlign: 'center',
                  color: '#666',
                  fontSize: '1.1rem',
                  marginTop: '40px',
                  height: '300px',
                }}
              >
                No liked photos yet. Click the heart icon on any photo to save it here!
              </p>
            ) : visibleItems.length === 0 ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#666' }}>
                No photos found in this category.
              </p>
            ) : (
              visibleItems.map((img, index) => {
                const liked = isUrlLiked(img);
                return (
                  <div key={img.id || index} className="gallery-filter-item">
                    <img src={img.src} alt={`${img.category} event`} loading="lazy" />
                    <div
                      className="gallery-item-overlay"
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('.like-btn')) return;
                        setLightboxIndex(index);
                      }}
                    >
                      <i className="fas fa-search-plus"></i>
                      <button
                        className={`like-btn ${liked ? 'liked' : ''}`}
                        onClick={(e) => handleToggleLike(e, img)}
                        aria-label="Like photo"
                      >
                        <i className={`${liked ? 'fas' : 'far'} fa-heart`}></i>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div
        className={`lightbox ${lightboxIndex !== null ? 'active' : ''}`}
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target as HTMLElement).classList.contains('lightbox-content')
          ) {
            setLightboxIndex(null);
          }
        }}
      >
        <button
          className="lightbox-nav lightbox-prev"
          onClick={(e) => {
            e.stopPropagation();
            if (visibleItems.length > 0) {
              setLightboxIndex((prev) =>
                prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
              );
            }
          }}
        >
          <i className="fas fa-chevron-left"></i>
        </button>
        <div className="lightbox-content">
          <button className="lightbox-close" onClick={() => setLightboxIndex(null)}>
            <i className="fas fa-times"></i>
          </button>
          {lightboxIndex !== null && visibleItems[lightboxIndex] && (
            <img
              src={visibleItems[lightboxIndex].src}
              alt="Lightbox Image"
              className="lightbox-img"
            />
          )}
        </div>
        <button
          className="lightbox-nav lightbox-next"
          onClick={(e) => {
            e.stopPropagation();
            if (visibleItems.length > 0) {
              setLightboxIndex((prev) =>
                prev === null ? null : (prev + 1) % visibleItems.length
              );
            }
          }}
        >
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>
    </>
  );
}

export default function GalleryPage() {
  return (
    <>
      <Navbar />

      <header
        className="section"
        style={{
          background:
            "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('https://images.unsplash.com/photo-1467810563316-b5476525c0f9?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80') center/cover no-repeat",
          color: '#fff',
          padding: '120px 0',
          textAlign: 'center',
        }}
      >
        <div className="container">
          <h1 className="page-header-title">Our Event Gallery</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
            Capturing moments, creating memories. Explore our finest work.
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="container section">
            <p style={{ textAlign: 'center' }}>Loading gallery...</p>
          </div>
        }
      >
        <GalleryContent />
      </Suspense>

      <Footer />
    </>
  );
}
