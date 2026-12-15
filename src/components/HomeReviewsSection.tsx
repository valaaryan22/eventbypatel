'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { ReviewItem } from '@/lib/reviews';

interface HomeReviewsSectionProps {
  initialReviews: ReviewItem[];
}

const EVENT_TYPES = [
  'Wedding Decoration',
  'Birthday Party',
  'Corporate Event',
  'Baby Shower',
  'Anniversary',
  'Home Decor',
  'Engagement Ceremony',
  'Kanku Pagla',
  'Chhatthi Pooja',
];

export default function HomeReviewsSection({ initialReviews }: HomeReviewsSectionProps) {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState('Wedding Decoration');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name,
          event_type: eventType,
          rating,
          comment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to submit review');
      }

      setReviews((prev) => [data as ReviewItem, ...prev]);
      setName('');
      setComment('');
      setRating(5);
      setStatusMsg({ text: 'Thank you! Your review has been published.', isError: false });
      setTimeout(() => {
        setModalOpen(false);
        setStatusMsg(null);
      }, 1200);
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : 'Unable to submit review.',
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const displayedReviews = reviews.slice(0, 6);

  return (
    <section className="reviews-home-section">
      <div className="container">
        <div className="reviews-header-row">
          <div>
            <h2 className="section-title" style={{ marginBottom: '12px' }}>
              What Our Clients Say
            </h2>
            <p className="reviews-subtitle">
              Real stories and feedback from families and businesses we&apos;ve celebrated with.
            </p>
          </div>
        </div>

        <div className="reviews-grid">
          {displayedReviews.map((review) => (
            <article key={review.id} className="review-card">
              <div className="review-card-top">
                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <i
                      key={i}
                      className={`fas fa-star ${i < review.rating ? 'star-filled' : 'star-empty'}`}
                    ></i>
                  ))}
                </div>
                <span className="review-event-badge">{review.event_type}</span>
              </div>

              <p className="review-comment">&ldquo;{review.comment}&rdquo;</p>

              <div className="review-author">
                <div className="review-avatar">{review.name.charAt(0).toUpperCase()}</div>
                <div>
                  <h4 className="review-author-name">{review.name}</h4>
                  <span className="review-date">
                    {new Date(review.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="reviews-actions-row">
          <button type="button" className="btn" onClick={() => setModalOpen(true)}>
            <i className="fas fa-pen" style={{ marginRight: '8px' }}></i> Write a Review
          </button>
          <Link href="/reviews" className="btn btn-secondary">
            View All Reviews
          </Link>
        </div>
      </div>

      {modalOpen && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          style={{
            display: 'flex',
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 10000,
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '14px',
              maxWidth: '480px',
              width: '100%',
              padding: '28px',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
            }}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close review modal"
              style={{
                position: 'absolute',
                top: '14px',
                right: '18px',
                background: 'none',
                border: 'none',
                fontSize: '1.6rem',
                cursor: 'pointer',
                color: '#64748b',
              }}
            >
              &times;
            </button>

            <h3 style={{ marginBottom: '6px', color: 'var(--secondary-color)', fontSize: '1.45rem' }}>
              Share Your Experience
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '18px' }}>
              Your feedback helps future clients plan their special event with confidence.
            </p>

            {statusMsg && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  marginBottom: '14px',
                  fontSize: '0.9rem',
                  background: statusMsg.isError ? '#fee2e2' : '#dcfce7',
                  color: statusMsg.isError ? '#b91c1c' : '#166534',
                }}
              >
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="home-review-name">Your Name</label>
                <input
                  id="home-review-name"
                  type="text"
                  required
                  placeholder="e.g. Priya Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="home-review-event">Event Type</label>
                <select
                  id="home-review-event"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontFamily: 'inherit',
                  }}
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Your Rating</label>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '1.5rem',
                        color: star <= rating ? '#d4af37' : '#cbd5e1',
                      }}
                    >
                      <i className="fas fa-star"></i>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="home-review-comment">Your Review</label>
                <textarea
                  id="home-review-comment"
                  rows={3}
                  required
                  placeholder="Tell us what you loved about the decoration and management..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
