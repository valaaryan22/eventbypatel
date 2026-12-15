'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Api } from '@/lib/apiClient';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const res = await Api.post('/auth/forgot-password', {
        email,
        frontend_url: window.location.origin,
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ text: data.message, isError: false });
      } else {
        setMessage({ text: data.detail || 'Failed to send reset link', isError: true });
      }
    } catch {
      setMessage({ text: 'An error occurred. Please try again.', isError: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      id="main-content"
      style={{
        background: "url('/images/wedding/img4.jpeg') no-repeat center center fixed",
        backgroundSize: 'cover',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(15px)',
          zIndex: 0,
        }}
      ></div>
      <div className="form-container" style={{ position: 'relative', zIndex: 2, width: '90%', maxWidth: '420px', margin: '20px' }}>
        <h1>Forgot Password</h1>
        {message && (
          <div
            style={{
              padding: '10px',
              borderRadius: '6px',
              marginBottom: '15px',
              textAlign: 'center',
              background: message.isError ? '#fee2e2' : '#d4edda',
              color: message.isError ? '#ef4444' : '#155724',
            }}
          >
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fp-email">Email Address</label>
            <input
              type="email"
              id="fp-email"
              required
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        <div className="auth-links" style={{ marginTop: '15px', textAlign: 'center' }}>
          <Link href="/login">Back to Login</Link>
        </div>
      </div>
    </main>
  );
}
