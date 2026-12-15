'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Api } from '@/lib/apiClient';
import { resolveImageUrl } from '@/lib/imageUtils';
import type { RawGalleryItem } from '@/lib/gallery';

interface GalleryItem {
  id: string;
  src: string;
  rawSrc: string;
  category: string;
}

const BATCH_SIZE = 24;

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

interface GalleryClientProps {
  initialItems: RawGalleryItem[];
}

function FilterQuerySync({ onFilter }: { onFilter: (filter: string) => void }) {
  const searchParams = useSearchParams();
  const filterParam = searchParams.get('filter') || 'all';

  useEffect(() => {
    onFilter(filterParam);
  }, [filterParam, onFilter]);

  return null;
}

export default function GalleryClient({ initialItems }: GalleryClientProps) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [likedPhotos, setLikedPhotos] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [displayLimit, setDisplayLimit] = useState(BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const items = useMemo<GalleryItem[]>(
    () =>
      initialItems.map((item) => ({
        id: item.id,
        rawSrc: item.image_url,
        src: resolveImageUrl(item.image_url),
        category: normalizeCategory(item.title),
      })),
    [initialItems]
  );

  const handleFilterFromQuery = useCallback((filter: string) => {
    setActiveFilter(filter);
    setDisplayLimit(BATCH_SIZE);
  }, []);

  useEffect(() => {
    async function loadLikes() {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (token) {
        try {
          const serverLikes = await Api.get<string[]>('/likes/me', true);
          setLikedPhotos(serverLikes || []);
          return;
        } catch {
          // Fall back to guest likes if token request fails
        }
      }
      if (typeof window !== 'undefined') {
        const guest = JSON.parse(localStorage.getItem('guestLikedPhotos') || '[]');
        setLikedPhotos(guest);
      }
    }
    loadLikes();
  }, []);

  const likedSet = useMemo(() => new Set(likedPhotos), [likedPhotos]);

  const isUrlLiked = useCallback(
    (item: GalleryItem) => likedSet.has(item.src) || likedSet.has(item.rawSrc),
    [likedSet]
  );

  const filteredItems = useMemo(() => {
    if (activeFilter === 'liked') {
      return items.filter(isUrlLiked);
    }
    if (activeFilter === 'all') {
      return items;
    }
    return items.filter((img) => img.category === activeFilter);
  }, [items, activeFilter, isUrlLiked]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, displayLimit),
    [filteredItems, displayLimit]
  );

  const hasMore = displayLimit < filteredItems.length;

  useEffect(() => {
    if (!hasMore || !loadMoreRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDisplayLimit((prev) => Math.min(prev + BATCH_SIZE, filteredItems.length));
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMore, filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft' && filteredItems.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
      if (e.key === 'ArrowRight' && filteredItems.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, filteredItems.length]);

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
      <Suspense fallback={null}>
        <FilterQuerySync onFilter={handleFilterFromQuery} />
      </Suspense>
      <div className="container section">
        <div className="gallery-filtered-section">
          <div className="gallery-filters" role="group" aria-label="Filter gallery by event category">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                aria-pressed={activeFilter === opt.key}
                className={`gallery-filter-btn ${activeFilter === opt.key ? 'active' : ''}`}
                style={opt.isLiked ? { color: '#ef4444', borderColor: '#ef4444' } : undefined}
                onClick={() => {
                  setActiveFilter(opt.key);
                  setDisplayLimit(BATCH_SIZE);
                }}
              >
                {opt.isLiked && <i className="fas fa-heart" aria-hidden="true" style={{ marginRight: '6px' }}></i>}
                {opt.label}
              </button>
            ))}
          </div>

          <div className="gallery-filter-grid" style={{ opacity: 1 }}>
            {activeFilter === 'liked' && filteredItems.length === 0 ? (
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
            ) : filteredItems.length === 0 ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#666' }}>
                No photos found in this category.
              </p>
            ) : (
              visibleItems.map((img, index) => {
                const liked = isUrlLiked(img);
                return (
                  <div key={img.id || index} className="gallery-filter-item">
                    <Image
                      src={img.src}
                      alt={`${img.category} event`}
                      fill
                      sizes="(max-width: 600px) 100vw, (max-width: 992px) 50vw, 25vw"
                      priority={index < 4}
                      unoptimized={img.src.startsWith('data:')}
                    />
                    <div
                      className="gallery-item-overlay"
                      role="button"
                      tabIndex={0}
                      aria-label={`Open ${img.category} photo in lightbox`}
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('.like-btn')) return;
                        setLightboxIndex(index);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLightboxIndex(index);
                        }
                      }}
                    >
                      <i className="fas fa-search-plus" aria-hidden="true"></i>
                      <button
                        type="button"
                        className={`like-btn ${liked ? 'liked' : ''}`}
                        onClick={(e) => handleToggleLike(e, img)}
                        aria-label={liked ? 'Unlike photo' : 'Like photo'}
                        aria-pressed={liked}
                      >
                        <i className={`${liked ? 'fas' : 'far'} fa-heart`} aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {hasMore && (
            <div ref={loadMoreRef} style={{ textAlign: 'center', marginTop: '32px' }}>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  setDisplayLimit((prev) => Math.min(prev + BATCH_SIZE, filteredItems.length))
                }
              >
                Load More ({filteredItems.length - visibleItems.length} remaining)
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        className={`lightbox ${lightboxIndex !== null ? 'active' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Gallery photo preview"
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
          type="button"
          className="lightbox-nav lightbox-prev"
          aria-label="Previous photo"
          onClick={(e) => {
            e.stopPropagation();
            if (filteredItems.length > 0) {
              setLightboxIndex((prev) =>
                prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
              );
            }
          }}
        >
          <i className="fas fa-chevron-left" aria-hidden="true"></i>
        </button>
        <div className="lightbox-content">
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close photo preview"
            onClick={() => setLightboxIndex(null)}
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>
          {lightboxIndex !== null && filteredItems[lightboxIndex] && (
            <img
              src={filteredItems[lightboxIndex].src}
              alt={`${filteredItems[lightboxIndex].category} event preview`}
              className="lightbox-img"
            />
          )}
        </div>
        <button
          type="button"
          className="lightbox-nav lightbox-next"
          aria-label="Next photo"
          onClick={(e) => {
            e.stopPropagation();
            if (filteredItems.length > 0) {
              setLightboxIndex((prev) =>
                prev === null ? null : (prev + 1) % filteredItems.length
              );
            }
          }}
        >
          <i className="fas fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
    </>
  );
}
