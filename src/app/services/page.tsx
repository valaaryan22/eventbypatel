'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Api } from '@/lib/apiClient';
import { getServiceImageUrl } from '@/lib/imageUtils';

interface ServiceItem {
  id: string | number;
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
  category?: string;
}

const FALLBACK_SERVICES: ServiceItem[] = [
  {
    id: 1,
    name: 'Wedding Planning',
    description: 'Complete wedding decoration including floral arrangements, stage setup, and lighting.',
    price: 5000.0,
    category: 'Wedding',
  },
  {
    id: 2,
    name: 'Corporate Events',
    description: 'Professional setup for corporate events, including podiums, backdrops, and seating.',
    price: 2500.0,
    category: 'Corporate',
  },
  {
    id: 3,
    name: 'Birthday Decoration',
    description: 'Colorful and fun decorations for birthday parties of all ages.',
    price: 800.0,
    category: 'Birthday',
  },
  {
    id: 4,
    name: 'Baby Shower',
    description: 'Celebrate the arrival of your little one with themed decorations and games.',
    price: 1200.0,
    category: 'Baby Shower',
  },
  {
    id: 5,
    name: 'Anniversary',
    description: 'Timeless and romantic decorations for your special milestone.',
    price: 1500.0,
    category: 'Anniversary',
  },
  {
    id: 6,
    name: 'Home Decor',
    description: 'Add festive charm to your home for pujas, festivals, and gatherings.',
    price: 2000.0,
    category: 'Home Decor',
  },
];

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    async function loadServices() {
      try {
        const data = await Api.get<ServiceItem[]>('/services');
        if (data && data.length > 0) {
          setServices(data);
        } else {
          setServices(FALLBACK_SERVICES);
        }
      } catch {
        setServices(FALLBACK_SERVICES);
      } finally {
        setLoading(false);
      }
    }
    loadServices();
  }, []);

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
          event_date: eventDateTime,
          time: eventTime,
          location: eventLocation,
          package: eventPackage,
          special_requests: combinedRequests,
        },
        hasToken
      );

      if (!res.ok) {
        throw new Error('Booking API returned error');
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
      <Navbar />

      <header
        className="section hero-services"
        style={{
          background:
            "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80') center/cover no-repeat",
          color: '#fff',
          padding: '150px 0',
          textAlign: 'center',
          minHeight: '50vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div className="container">
          <h1 className="page-header-title">Our Premium Services</h1>
          <p style={{ fontSize: '1.2rem' }}>
            Choose from our wide range of event planning and decoration services.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div id="services-grid" className="services-grid">
            {loading ? (
              <p style={{ textAlign: 'center', width: '100%' }}>Loading services...</p>
            ) : (
              services.map((service) => (
                <div key={service.id} className="service-card">
                  <div className="service-img-container">
                    <img
                      src={getServiceImageUrl(service)}
                      alt={service.name}
                      className="service-real-img"
                    />
                  </div>
                  <div className="service-content">
                    <h3 className="service-title">{service.name}</h3>
                    <p
                      className="service-category"
                      style={{ color: '#888', fontSize: '0.9em', textTransform: 'capitalize' }}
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
              ))
            )}
          </div>
        </div>
      </section>

      {modalOpen && (
        <div
          id="booking-modal"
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
            <h2 style={{ marginTop: 0, marginBottom: '15px', fontSize: '1.4rem' }}>
              Book {selectedServiceName || 'Service'}
            </h2>
            <form id="booking-form" onSubmit={handleBookingSubmit}>
              <div className="form-group">
                <label>Selected Package:</label>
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
                  <label>Your Name:</label>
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
                  <label>Phone Number:</label>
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
                  <label>Event Date:</label>
                  <input
                    type="date"
                    id="event-date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label>Event Time:</label>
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
                <label>Event Location/Address:</label>
                <input
                  type="text"
                  id="event-location"
                  placeholder="e.g. Arise flours Gota, Ahmedabad"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Special Requests/Notes:</label>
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

      <Footer />
    </>
  );
}
