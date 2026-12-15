'use client';

import React, { useState } from 'react';
import { Api } from '@/lib/apiClient';

interface ContactFormProps {
  className?: string;
  includePhone?: boolean;
  messageRows?: number;
}

export default function ContactForm({
  className = '',
  includePhone = true,
  messageRows = 4,
}: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ text: string; color: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await Api.post('/contact', {
        name,
        email,
        phone: includePhone ? phone : null,
        message,
      });

      // Best-effort forwarding to Web3Forms to preserve legacy notification channel
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: '597f13e3-a928-4c0c-a952-5465b1e76b1b',
          name,
          email,
          phone,
          message,
        }),
      }).catch(() => {});

      if (res.ok) {
        setResult({ text: 'Message sent successfully!', color: 'green' });
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
        setTimeout(() => setResult(null), 5000);
      } else {
        const data = await res.json().catch(() => ({}));
        setResult({
          text: 'Failed to send message: ' + (data.detail || 'Unknown error'),
          color: 'red',
        });
      }
    } catch {
      setResult({
        text: 'An error occurred while sending the message. Please try again later.',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="form-group">
        <label htmlFor="contact-name-field" className={includePhone ? 'sr-only' : undefined}>
          Name
        </label>
        <input
          type="text"
          name="name"
          id="contact-name-field"
          placeholder="Your Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="contact-email-field" className={includePhone ? 'sr-only' : undefined}>
          Email
        </label>
        <input
          type="email"
          name="email"
          id="contact-email-field"
          placeholder="Your Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {includePhone && (
        <div className="form-group">
          <label htmlFor="contact-phone-field" className="sr-only">
            Phone Number
          </label>
          <input
            type="tel"
            name="phone"
            id="contact-phone-field"
            placeholder="Your Phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      )}
      <div className="form-group">
        <label htmlFor="contact-message-field" className={includePhone ? 'sr-only' : undefined}>
          Message
        </label>
        <textarea
          name="message"
          id="contact-message-field"
          placeholder="Your Message"
          rows={messageRows}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        ></textarea>
      </div>
      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? 'Sending...' : 'Send Message'}
      </button>
      {result && (
        <div
          role="status"
          aria-live="polite"
          className="form-result"
          style={{ marginTop: '15px', fontWeight: 'bold', textAlign: 'center', color: result.color }}
        >
          {result.text}
        </div>
      )}
    </form>
  );
}
