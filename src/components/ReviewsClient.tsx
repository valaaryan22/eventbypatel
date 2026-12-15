'use client';

import React, { useState } from 'react';
import Link from 'next/link';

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

export default function ReviewsClient() {
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState('Wedding Decoration');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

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

      setName('');
      setComment('');
      setRating(5);
      setFeedback({ text: 'Thank you! Your review has been published.', isError: false });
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
      <div className="review-form-card" style={{ maxWidth: '560px', margin: '0 auto' }}>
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
            {feedback.text}{' '}
            {!feedback.isError && (
              <Link href="/" style={{ fontWeight: 600, textDecoration: 'underline', marginLeft: '6px' }}>
                View on Home &rarr;
              </Link>
            )}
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
    </div>
  );
}
