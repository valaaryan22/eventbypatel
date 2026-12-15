'use client';

import React, { useState } from 'react';
import type { ReviewItem } from '@/lib/reviews';

interface ReviewsClientProps {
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

export default function ReviewsClient({ initialReviews }: ReviewsClientProps) {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState('Wedding Decoration');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name, event_type: eventType, rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to submit review');
      }

      setReviews((prev) => [data as ReviewItem, ...prev]);
      setName('');
      setComment('');
      setRating(5);
      setFeedback({ text: 'Thank you! Your review is now live.', isError: false });
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Unable to submit review.',
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section">
      <div className="reviews-page-layout">
        <div className="review-form-card">
          <div className="review-summary-pill">
            <i className="fas fa-star" style={{ color: '#d4af37' }}></i>
            <strong>{avgRating}</strong> / 5.0 Average ({reviews.length} reviews)
          </div>
          <h2 style={{ marginBottom: '8px', color: 'var(--secondary-color)' }}>Add Your Review</h2>
          <p style={{ color: '#64748b', marginBottom: '20px', fontSize: '0.95rem' }}>
            Celebrated an event with Event&apos;s By Patel? Share your experience below!
          </p>

          {feedback && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '0.9rem',
                background: feedback.isError ? '#fee2e2' : '#dcfce7',
                color: feedback.isError ? '#b91c1c' : '#166534',
              }}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="client-review-name">Your Name</label>
              <input
                id="client-review-name"
                type="text"
                required
                placeholder="e.g. Rohan & Meera"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="client-review-event">Event Type</label>
              <select
                id="client-review-event"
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
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Rating</label>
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
                      fontSize: '1.6rem',
                      color: star <= rating ? '#d4af37' : '#cbd5e1',
                    }}
                  >
                    <i className="fas fa-star"></i>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="client-review-comment">Review Message</label>
              <textarea
                id="client-review-comment"
                rows={4}
                required
                placeholder="Write about the decor, service, and overall experience..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish Review'}
            </button>
          </form>
        </div>

        <div>
          <h2 style={{ marginBottom: '20px', color: 'var(--secondary-color)' }}>
            Client Testimonials ({reviews.length})
          </h2>
          <div className="reviews-list-grid">
            {reviews.map((review) => (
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
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
