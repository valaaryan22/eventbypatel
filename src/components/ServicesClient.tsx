'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Api } from '@/lib/apiClient';
import { getServiceImageUrl } from '@/lib/imageUtils';
import type { ServiceItem } from '@/lib/services';

interface ServicesClientProps {
  services: ServiceItem[];
}

export default function ServicesClient({ services }: ServicesClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [selectedServiceName, setSelectedServiceName] = useState<string>('');
  const [eventPackage, setEventPackage] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openBookingModal = (id: string | number, name: string) => {
    setSelectedServiceId(String(id));
    setSelectedServiceName(name);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const eventDateTime = new Date(`${eventDate}T${eventTime || '00:00'}`).toISOString();
      const combinedRequests = `Customer: ${customerName} (${customerPhone}). Requests: ${specialRequests}`;

      const hasToken = typeof window !== 'undefined' && Boolean(localStorage.getItem('token'));
      const res = await Api.post(
        '/bookings',
        {
          service_id: selectedServiceId,
          customer_name: customerName,
          customer_phone: customerPhone,
          event_date: eventDateTime,
          time: eventTime,
          location: eventLocation,
          package: eventPackage,
          special_requests: combinedRequests,
        },
        hasToken
      );

      const bookingData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(bookingData.detail || 'Booking API returned error');
      }
      if (bookingData.id && typeof window !== 'undefined') {
        const existing: string[] = JSON.parse(localStorage.getItem('recentBookingIds') || '[]');
        const nextIds = [bookingData.id, ...existing.filter((id) => id !== bookingData.id)].slice(0, 20);
        localStorage.setItem('recentBookingIds', JSON.stringify(nextIds));
      }

      let message = `Hello! I would like to book a service with Event's By Patel.\n\n`;
      message += `*Customer Details:*\n`;
      message += `- Name: ${customerName}\n`;
      message += `- Phone: ${customerPhone}\n\n`;
      message += `*Booking Details:*\n`;
      message += `- Service: ${selectedServiceName}\n`;
      message += `- Date: ${eventDate}\n`;
      message += `- Time: ${eventTime}\n`;
      message += `- Location: ${eventLocation}\n`;
      message += `- Package: ${eventPackage}\n`;
      if (specialRequests) {
        message += `- Special Requests: ${specialRequests}\n`;
      }

      const whatsappUrl = `https://wa.me/916351985104?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');

      alert('Booking stored successfully! Redirecting you to WhatsApp to complete your booking.');
      closeModal();
      setEventPackage('');
      setCustomerName('');
      setCustomerPhone('');
      setEventDate('');
      setEventTime('');
      setEventLocation('');
      setSpecialRequests('');
    } catch (error) {
      console.error('Booking failed:', error);
      alert('Failed to process booking. Please try again or contact support.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div id="services-grid" className="services-grid">
        {services.map((service, index) => {
          const imgSrc = getServiceImageUrl(service);
          return (
            <div key={service.id} className="service-card">
              <div className="service-img-container">
                <Image
                  src={imgSrc}
                  alt={service.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="service-real-img"
                  priority={index < 3}
                  unoptimized={imgSrc.startsWith('data:')}
                />
              </div>
              <div className="service-content">
                <h3 className="service-title">{service.name}</h3>
                <p
                  className="service-category"
                  style={{ color: '#596577', fontSize: '0.9em', textTransform: 'capitalize' }}
                >
                  {service.category}
                </p>
                <p className="service-desc">
                  {service.description || 'No description available.'}
                </p>
                <button
                  className="btn"
                  style={{ width: '100%', marginTop: '10px' }}
                  onClick={() => openBookingModal(service.id, service.name)}
                >
                  Book Now
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div
          id="booking-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          style={{
            display: 'flex',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.5)',
            zIndex: 2000,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: '20px 30px',
              borderRadius: '8px',
              maxWidth: '500px',
              width: '90%',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <button
              type="button"
              aria-label="Close booking dialog"
              onClick={closeModal}
              style={{
                position: 'absolute',
                top: '5px',
                right: '15px',
                border: 'none',
                background: 'none',
                fontSize: '1.5rem',
                cursor: 'pointer',
              }}
            >
              &times;
            </button>
            <h2 id="booking-modal-title" style={{ marginTop: 0, marginBottom: '15px', fontSize: '1.4rem' }}>
              Book {selectedServiceName || 'Service'}
            </h2>
            <form id="booking-form" onSubmit={handleBookingSubmit}>
              <div className="form-group">
                <label htmlFor="event-package">Selected Package:</label>
                <select
                  id="event-package"
                  required
                  value={eventPackage}
                  onChange={(e) => setEventPackage(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '5px',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                  }}
                >
                  <option value="" disabled>
                    Select a package
                  </option>
                  <option value="Basic">Basic Package</option>
                  <option value="Standard">Standard Package</option>
                  <option value="Premium">Premium Package</option>
                  <option value="Custom">Custom Package</option>
                </select>
              </div>
              <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label htmlFor="customer-name">Your Name:</label>
                  <input
                    type="text"
                    id="customer-name"
                    placeholder="John Doe"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label htmlFor="customer-phone">Phone Number:</label>
                  <input
                    type="tel"
                    id="customer-phone"
                    placeholder="+91..."
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label htmlFor="event-date">Event Date:</label>
                  <input
                    type="date"
                    id="event-date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label htmlFor="event-time">Event Time:</label>
                  <input
                    type="time"
                    id="event-time"
                    required
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="event-location">Event Location/Address:</label>
                <input
                  type="text"
                  id="event-location"
                  placeholder="e.g. Arise Flours, Gota, Ahmedabad"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="special-requests">Special Requests/Notes:</label>
                <textarea
                  id="special-requests"
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                ></textarea>
              </div>
              <button
                type="submit"
                className="btn"
                style={{ width: '100%', padding: '10px', marginTop: '5px' }}
                disabled={submitting}
              >
                {submitting ? 'Processing...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
