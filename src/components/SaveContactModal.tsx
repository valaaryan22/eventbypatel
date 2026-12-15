'use client';

import React, { useEffect, useState } from 'react';

interface SaveContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SaveContactModal({ isOpen, onClose }: SaveContactModalProps) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      const savedName = localStorage.getItem('savedContactName');
      if (savedName) setName(savedName);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    localStorage.setItem('savedContactName', trimmedName);
    localStorage.setItem('savedContactMessage', trimmedMessage);

    const whatsappNumber = '916351985104';
    const text = `Hello, my name is ${trimmedName}. \n${trimmedMessage}`;
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

    window.open(whatsappUrl, '_blank');
    onClose();
  };

  return (
    <div
      id="saveContactModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-contact-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        display: 'flex',
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(4px)',
        zIndex: 10000,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        className="contact-modal-content"
        style={{
          background: '#fff',
          padding: '30px',
          borderRadius: '16px',
          width: '90%',
          maxWidth: '420px',
          boxShadow: '0 15px 40px rgba(0,0,0,0.25)',
          position: 'relative',
          fontFamily: 'inherit',
        }}
      >
        <button
          type="button"
          id="closeContactModal"
          aria-label="Close contact modal"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '15px',
            right: '20px',
            fontSize: '1.8rem',
            cursor: 'pointer',
            color: '#64748b',
            lineHeight: 1,
            background: 'none',
            border: 'none',
            transition: 'color 0.2s',
          }}
        >
          &times;
        </button>
        <h3
          id="save-contact-modal-title"
          style={{
            marginTop: 0,
            marginBottom: '20px',
            color: '#1e293b',
            fontSize: '1.4rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <i className="fab fa-whatsapp" aria-hidden="true" style={{ color: '#25D366', fontSize: '1.6rem' }}></i> Contact Admin
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '20px', lineHeight: 1.5 }}>
          Fill out the details below. We&apos;ll save your information and open a direct WhatsApp chat with us.
        </p>
        <form id="saveContactForm" onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label
              htmlFor="waName"
              style={{ display: 'block', marginBottom: '6px', fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}
            >
              Your Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              id="waName"
              required
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                outline: 'none',
                fontFamily: 'inherit',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div className="form-group" style={{ marginBottom: '25px' }}>
            <label
              htmlFor="waMessage"
              style={{ display: 'block', marginBottom: '6px', fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}
            >
              Message <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              id="waMessage"
              rows={4}
              required
              placeholder="Hi, I'm interested in planning an event..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                outline: 'none',
                fontFamily: 'inherit',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
                resize: 'vertical',
              }}
            ></textarea>
          </div>
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '1.05rem',
              backgroundColor: '#25D366',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)',
              fontFamily: 'inherit',
            }}
          >
            <i className="fab fa-whatsapp" style={{ fontSize: '1.2rem' }}></i> Open WhatsApp
          </button>
        </form>
      </div>
    </div>
  );
}
