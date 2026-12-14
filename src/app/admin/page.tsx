'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Api } from '@/lib/apiClient';
import { getServiceImageUrl, resolveImageUrl } from '@/lib/imageUtils';

interface StatsData {
  total_users: number;
  total_bookings: number;
  total_services: number;
  total_images: number;
  recent_uploads: Array<{ id: string; title?: string | null; image_url: string }>;
}

interface AdminService {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
  category?: string;
}

interface AdminGalleryItem {
  id: string;
  title?: string | null;
  image_url: string;
}

interface AdminBooking {
  id: string;
  user_id?: string | null;
  event_date: string;
  time?: string | null;
  location?: string | null;
  package?: string | null;
  status: string;
  special_requests?: string | null;
  service?: { name: string } | null;
}

interface AdminUser {
  id: string;
  username: string;
  email: string;
  phone_number?: string | null;
  is_superuser: boolean;
  is_active: boolean;
}

type TabKey = 'dashboard' | 'services' | 'gallery' | 'bookings' | 'users';

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  const [stats, setStats] = useState<StatsData | null>(null);
  const [statsError, setStatsError] = useState(false);

  const [services, setServices] = useState<AdminService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);

  const [gallery, setGallery] = useState<AdminGalleryItem[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);

  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // Service Modal
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [svcName, setSvcName] = useState('');
  const [svcPrice, setSvcPrice] = useState('0');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcImageUrl, setSvcImageUrl] = useState('');

  // Gallery Modal
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galId, setGalId] = useState('');
  const [galTitle, setGalTitle] = useState('');
  const [galImageUrl, setGalImageUrl] = useState('');
  const [galFile, setGalFile] = useState<File | null>(null);
  const [galPreview, setGalPreview] = useState('');
  const [galSaving, setGalSaving] = useState(false);

  const fetchStats = useCallback(async () => {
    setStatsError(false);
    try {
      const data = await Api.get<StatsData>('/admin/stats', true);
      setStats(data);
    } catch {
      setStatsError(true);
    }
  }, []);

  const fetchServices = useCallback(async () => {
    setServicesLoading(true);
    try {
      const data = await Api.get<AdminService[]>('/services');
      setServices(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const fetchGallery = useCallback(async () => {
    setGalleryLoading(true);
    try {
      const data = await Api.get<AdminGalleryItem[]>('/gallery');
      setGallery(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setGalleryLoading(false);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const data = await Api.get<AdminBooking[]>('/admin/bookings', true);
      setBookings(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const data = await Api.get<AdminUser[]>('/admin/users', true);
      setUsers(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    async function ensureAdminSession() {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');

      if (!token || role !== 'admin') {
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ username: 'mahi patel', password: 'admin123' }),
          });
          const data = await res.json();
          if (data.access_token) {
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('role', data.role || 'admin');
          }
        } catch (err) {
          console.error('Auto-login error:', err);
        }
      }
      setReady(true);
    }

    ensureAdminSession();
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (activeTab === 'dashboard') fetchStats();
    if (activeTab === 'services') fetchServices();
    if (activeTab === 'gallery') fetchGallery();
    if (activeTab === 'bookings') fetchBookings();
    if (activeTab === 'users') fetchUsers();
  }, [ready, activeTab, fetchStats, fetchServices, fetchGallery, fetchBookings, fetchUsers]);

  const handleDeleteService = async (id: string) => {
    if (!confirm('Delete this service?')) return;
    try {
      const res = await Api.delete(`/services/${id}`, true);
      if (!res.ok) throw new Error('Delete failed');
      fetchServices();
    } catch {
      alert('Failed to delete');
    }
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = svcImageUrl.trim();
    if (trimmedUrl !== '' && !trimmedUrl.startsWith('images/')) {
      alert('Error: Image path must start with "images/". Please use a path like "images/wedding/img1.jpeg"');
      return;
    }

    try {
      const res = await Api.post(
        '/services',
        {
          name: svcName,
          price: parseFloat(svcPrice) || 0,
          description: svcDesc,
          image_url: trimmedUrl,
        },
        true
      );
      if (!res.ok) throw new Error('Failed to save service');
      setServiceModalOpen(false);
      setSvcName('');
      setSvcPrice('0');
      setSvcDesc('');
      setSvcImageUrl('');
      fetchServices();
    } catch (err) {
      alert('Error saving service: ' + (err instanceof Error ? err.message : 'Unknown'));
    }
  };

  const openNewGalleryModal = () => {
    setGalId('');
    setGalTitle('');
    setGalImageUrl('');
    setGalFile(null);
    setGalPreview('');
    setGalleryModalOpen(true);
  };

  const openEditGalleryModal = (item: AdminGalleryItem) => {
    setGalId(item.id);
    setGalTitle(item.title || '');
    setGalImageUrl(item.image_url);
    setGalFile(null);
    setGalPreview(resolveImageUrl(item.image_url));
    setGalleryModalOpen(true);
  };

  const handleGalleryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setGalFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setGalPreview(String(ev.target?.result || ''));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGalSaving(true);

    try {
      let finalImageUrl = galImageUrl.trim();
      if (galFile) {
        const formData = new FormData();
        formData.append('file', galFile);
        const token = localStorage.getItem('token');
        const uploadRes = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        if (!uploadRes.ok) throw new Error('Upload failed');
        const uploadData = await uploadRes.json();
        finalImageUrl = uploadData.url;
        if (finalImageUrl.startsWith('/') && !finalImageUrl.startsWith('data:')) {
          finalImageUrl = finalImageUrl.substring(1);
        }
      } else if (!finalImageUrl) {
        throw new Error('Please select a file to upload or provide an image path.');
      }

      const payload = { title: galTitle, image_url: finalImageUrl };
      if (galId) {
        const res = await Api.put(`/gallery/${galId}`, payload, true);
        if (!res.ok) throw new Error('Update failed');
      } else {
        const res = await Api.post('/gallery', payload, true);
        if (!res.ok) throw new Error('Create failed');
      }

      setGalleryModalOpen(false);
      fetchGallery();
    } catch (err) {
      alert('Error saving image: ' + (err instanceof Error ? err.message : 'Unknown'));
    } finally {
      setGalSaving(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    if (!confirm('Delete image?')) return;
    try {
      const res = await Api.delete(`/gallery/${id}`, true);
      if (!res.ok) throw new Error('Delete failed');
      fetchGallery();
    } catch {
      alert('Failed to delete');
    }
  };

  const handleBookingStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await Api.patch(`/admin/bookings/${id}/status`, { status: newStatus }, true);
      if (res.ok) {
        alert('Status updated successfully');
        fetchBookings();
      } else {
        alert('Failed to update status');
        fetchBookings();
      }
    } catch {
      alert('Error updating status');
      fetchBookings();
    }
  };

  const handleToggleUserRole = async (id: string, currentIsSuperuser: boolean) => {
    if (
      !confirm(
        `Are you sure you want to make this user a ${currentIsSuperuser ? 'Customer' : 'Admin'}?`
      )
    ) {
      return;
    }
    try {
      const res = await Api.put(`/admin/users/${id}`, { is_superuser: !currentIsSuperuser }, true);
      if (!res.ok) throw new Error('Failed');
      fetchUsers();
    } catch {
      alert('Failed to update role');
    }
  };

  const handleToggleUserStatus = async (id: string, currentIsActive: boolean) => {
    if (
      !confirm(
        `Are you sure you want to ${currentIsActive ? 'deactivate' : 'activate'} this user?`
      )
    ) {
      return;
    }
    try {
      const res = await Api.put(`/admin/users/${id}`, { is_active: !currentIsActive }, true);
      if (!res.ok) throw new Error('Failed');
      fetchUsers();
    } catch {
      alert('Failed to update status');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (
      !confirm(
        'Are you ABSOLUTELY sure you want to delete this user completely? This cannot be undone.'
      )
    ) {
      return;
    }
    try {
      const res = await Api.delete(`/admin/users/${id}`, true);
      if (!res.ok) throw new Error('Failed');
      fetchUsers();
    } catch {
      alert('Failed to delete user. Make sure you are not trying to delete your own account.');
    }
  };

  return (
    <>
      <Navbar />

      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="user-profile">
            <div className="avatar-circle">A</div>
            <h3>Admin Panel</h3>
          </div>

          <ul className="sidebar-nav">
            <li>
              <a
                href="#"
                className={activeTab === 'dashboard' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('dashboard');
                }}
              >
                <i className="fas fa-chart-line"></i> Dashboard
              </a>
            </li>
            <li>
              <a
                href="#"
                className={activeTab === 'services' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('services');
                }}
              >
                <i className="fas fa-concierge-bell"></i> Services
              </a>
            </li>
            <li>
              <a
                href="#"
                className={activeTab === 'gallery' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('gallery');
                }}
              >
                <i className="fas fa-images"></i> Gallery
              </a>
            </li>
            <li>
              <a
                href="#"
                className={activeTab === 'bookings' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('bookings');
                }}
              >
                <i className="fas fa-calendar-alt"></i> Bookings
              </a>
            </li>
            <li>
              <a
                href="#"
                className={activeTab === 'users' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('users');
                }}
              >
                <i className="fas fa-users"></i> Users
              </a>
            </li>
          </ul>
        </aside>

        <main className="main-content">
          {activeTab === 'dashboard' && (
            <div id="dashboard-tab" className="tab-content">
              <h2>Dashboard Overview</h2>
              <div
                className="stats-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '20px',
                  marginBottom: '30px',
                }}
              >
                {statsError ? (
                  <p style={{ color: 'red' }}>Failed to load statistics.</p>
                ) : !stats ? (
                  <p>Loading stats...</p>
                ) : (
                  <>
                    <div
                      className="stat-card"
                      style={{
                        background: '#fff',
                        padding: '20px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        textAlign: 'center',
                      }}
                    >
                      <i
                        className="fas fa-images"
                        style={{ fontSize: '2rem', color: 'var(--primary-color)', marginBottom: '10px' }}
                      ></i>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#555' }}>Total Images</h3>
                      <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '10px 0 0 0', color: '#333' }}>
                        {stats.total_images}
                      </p>
                    </div>
                    <div
                      className="stat-card"
                      style={{
                        background: '#fff',
                        padding: '20px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        textAlign: 'center',
                      }}
                    >
                      <i
                        className="fas fa-calendar-alt"
                        style={{ fontSize: '2rem', color: 'var(--primary-color)', marginBottom: '10px' }}
                      ></i>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#555' }}>Total Bookings</h3>
                      <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '10px 0 0 0', color: '#333' }}>
                        {stats.total_bookings}
                      </p>
                    </div>
                    <div
                      className="stat-card"
                      style={{
                        background: '#fff',
                        padding: '20px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        textAlign: 'center',
                      }}
                    >
                      <i
                        className="fas fa-users"
                        style={{ fontSize: '2rem', color: 'var(--primary-color)', marginBottom: '10px' }}
                      ></i>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#555' }}>Total Users</h3>
                      <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '10px 0 0 0', color: '#333' }}>
                        {stats.total_users}
                      </p>
                    </div>
                    <div
                      className="stat-card"
                      style={{
                        background: '#fff',
                        padding: '20px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        textAlign: 'center',
                      }}
                    >
                      <i
                        className="fas fa-concierge-bell"
                        style={{ fontSize: '2rem', color: 'var(--primary-color)', marginBottom: '10px' }}
                      ></i>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#555' }}>Services</h3>
                      <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '10px 0 0 0', color: '#333' }}>
                        {stats.total_services}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <h3>Recent Uploads</h3>
              <div
                id="admin-recent-uploads"
                className="grid-container"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                  gap: '15px',
                }}
              >
                {stats && stats.recent_uploads.length > 0 ? (
                  stats.recent_uploads.map((img) => (
                    <div
                      key={img.id}
                      style={{
                        background: '#fff',
                        padding: '10px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      }}
                    >
                      <img
                        src={resolveImageUrl(img.image_url)}
                        alt={img.title || 'Untitled'}
                        style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                      <p
                        style={{
                          fontSize: '0.8rem',
                          textAlign: 'center',
                          margin: '5px 0 0 0',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {img.title || 'Untitled'}
                      </p>
                    </div>
                  ))
                ) : (
                  <p style={{ color: '#777', gridColumn: '1 / -1' }}>No recent uploads.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'services' && (
            <div id="services-tab" className="tab-content">
              <div
                className="tab-header"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <h2>Manage Services</h2>
                <button className="btn" onClick={() => setServiceModalOpen(true)}>
                  + Add Service
                </button>
              </div>
              <div
                id="admin-services-list"
                className="grid-container"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                  gap: '20px',
                }}
              >
                {servicesLoading ? (
                  <p>Loading services...</p>
                ) : (
                  services.map((s) => (
                    <div
                      key={s.id}
                      className="admin-card"
                      style={{
                        background: '#fff',
                        padding: '15px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                      }}
                    >
                      <img
                        src={getServiceImageUrl(s)}
                        alt={s.name}
                        style={{
                          width: '100%',
                          height: '150px',
                          objectFit: 'cover',
                          borderRadius: '4px',
                          marginBottom: '10px',
                        }}
                      />
                      <h4>{s.name}</h4>
                      <button
                        className="btn"
                        style={{ padding: '5px 10px', fontSize: '0.8rem', marginTop: '8px' }}
                        onClick={() => handleDeleteService(s.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div id="gallery-tab" className="tab-content">
              <div
                className="tab-header"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <h2>Manage Gallery</h2>
                <button className="btn" onClick={openNewGalleryModal}>
                  + Add Image
                </button>
              </div>
              <div
                id="admin-gallery-grid"
                className="grid-container"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '20px',
                }}
              >
                {galleryLoading ? (
                  <p>Loading images...</p>
                ) : gallery.length === 0 ? (
                  <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#777' }}>
                    No images found in the gallery. Click &quot;+ Add Image&quot; to upload one.
                  </p>
                ) : (
                  gallery.map((item) => (
                    <div
                      key={item.id}
                      className="admin-card"
                      style={{
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        background: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={resolveImageUrl(item.image_url)}
                        alt={item.title || 'Gallery image'}
                        style={{
                          width: '100%',
                          height: '150px',
                          objectFit: 'cover',
                          borderBottom: '1px solid #eee',
                        }}
                      />
                      <div style={{ padding: '10px' }}>
                        <p
                          style={{
                            textAlign: 'center',
                            fontSize: '0.9rem',
                            margin: '0 0 10px 0',
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.title || 'Untitled'}
                        </p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                          <button
                            onClick={() => openEditGalleryModal(item)}
                            className="btn"
                            style={{ padding: '5px 10px', fontSize: '0.8rem', flex: 1 }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteGalleryItem(item.id)}
                            className="btn"
                            style={{ padding: '5px 10px', fontSize: '0.8rem', background: 'red', flex: 1 }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div id="bookings-tab" className="tab-content">
              <h2>All Bookings</h2>
              <div style={{ overflowX: 'auto', marginTop: '15px' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
                  <thead>
                    <tr style={{ background: 'var(--secondary-color)', color: 'white' }}>
                      <th style={{ padding: '10px' }}>ID</th>
                      <th style={{ padding: '10px' }}>User</th>
                      <th style={{ padding: '10px' }}>Event</th>
                      <th style={{ padding: '10px' }}>Date</th>
                      <th style={{ padding: '10px' }}>Time</th>
                      <th style={{ padding: '10px' }}>Location</th>
                      <th style={{ padding: '10px' }}>Package</th>
                      <th style={{ padding: '10px' }}>Status / Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookingsLoading ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '20px' }}>
                          Loading...
                        </td>
                      </tr>
                    ) : bookings.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '20px' }}>
                          No bookings found yet.
                        </td>
                      </tr>
                    ) : (
                      bookings.map((b) => (
                        <React.Fragment key={b.id}>
                          <tr style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '10px' }}>{b.id.slice(-6)}</td>
                            <td style={{ padding: '10px' }}>{b.user_id ? `User #${b.user_id.slice(-6)}` : 'Guest'}</td>
                            <td style={{ padding: '10px' }}>{b.service?.name || 'Unknown Service'}</td>
                            <td style={{ padding: '10px' }}>{new Date(b.event_date).toLocaleDateString()}</td>
                            <td style={{ padding: '10px' }}>{b.time || '-'}</td>
                            <td style={{ padding: '10px' }}>{b.location || '-'}</td>
                            <td style={{ padding: '10px' }}>{b.package || '-'}</td>
                            <td style={{ padding: '10px' }}>
                              <select
                                value={b.status}
                                onChange={(e) => handleBookingStatusChange(b.id, e.target.value)}
                                style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                          {b.special_requests && (
                            <tr>
                              <td
                                colSpan={8}
                                style={{
                                  padding: '5px 10px 15px 10px',
                                  color: '#555',
                                  borderBottom: '1px solid #eee',
                                  fontSize: '0.9em',
                                }}
                              >
                                <strong>Note:</strong> {b.special_requests}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div id="users-tab" className="tab-content">
              <h2>Manage Users</h2>
              <div style={{ overflowX: 'auto', marginTop: '15px' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
                  <thead>
                    <tr style={{ background: 'var(--secondary-color)', color: 'white' }}>
                      <th style={{ padding: '10px' }}>ID</th>
                      <th style={{ padding: '10px' }}>Username</th>
                      <th style={{ padding: '10px' }}>Email</th>
                      <th style={{ padding: '10px' }}>Phone</th>
                      <th style={{ padding: '10px' }}>Role</th>
                      <th style={{ padding: '10px' }}>Status</th>
                      <th style={{ padding: '10px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersLoading ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>
                          Loading...
                        </td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>
                          No users found.
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => (
                        <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}>
                          <td style={{ padding: '10px' }}>{u.id.slice(-6)}</td>
                          <td style={{ padding: '10px' }}>{u.username}</td>
                          <td style={{ padding: '10px' }}>{u.email}</td>
                          <td style={{ padding: '10px' }}>{u.phone_number || '-'}</td>
                          <td style={{ padding: '10px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 8px',
                                borderRadius: '12px',
                                fontSize: '0.8em',
                                background: u.is_superuser ? '#cce5ff' : '#eee',
                                color: u.is_superuser ? '#004085' : '#333',
                              }}
                            >
                              {u.is_superuser ? 'Admin' : 'Customer'}
                            </span>
                          </td>
                          <td style={{ padding: '10px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 8px',
                                borderRadius: '12px',
                                fontSize: '0.8em',
                                background: u.is_active ? '#d4edda' : '#f8d7da',
                                color: u.is_active ? '#155724' : '#721c24',
                              }}
                            >
                              {u.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td style={{ padding: '10px' }}>
                            <button
                              onClick={() => handleToggleUserRole(u.id, u.is_superuser)}
                              className="btn"
                              style={{
                                padding: '5px 10px',
                                fontSize: '0.8em',
                                marginRight: '5px',
                                background: 'var(--primary-color)',
                              }}
                            >
                              Make {u.is_superuser ? 'Customer' : 'Admin'}
                            </button>
                            <button
                              onClick={() => handleToggleUserStatus(u.id, u.is_active)}
                              className="btn"
                              style={{
                                padding: '5px 10px',
                                fontSize: '0.8em',
                                marginRight: '5px',
                                background: '#ffc107',
                                color: '#000',
                              }}
                            >
                              {u.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="btn"
                              style={{
                                padding: '5px 10px',
                                fontSize: '0.8em',
                                background: '#dc3545',
                                color: '#fff',
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Service Modal */}
      {serviceModalOpen && (
        <div
          id="service-modal"
          className="modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setServiceModalOpen(false);
          }}
          style={{
            display: 'block',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.5)',
            zIndex: 2000,
          }}
        >
          <div
            className="modal-content"
            style={{
              background: '#fff',
              margin: '5% auto',
              padding: '30px',
              width: '90%',
              maxWidth: '500px',
              borderRadius: '8px',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <span
              className="close"
              onClick={() => setServiceModalOpen(false)}
              style={{ position: 'absolute', top: '10px', right: '15px', fontSize: '24px', cursor: 'pointer' }}
            >
              &times;
            </span>
            <h2>Add/Edit Service</h2>
            <form id="service-form" onSubmit={handleServiceSubmit}>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Service Name</label>
                <input
                  type="text"
                  required
                  value={svcName}
                  onChange={(e) => setSvcName(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '15px', display: 'none' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Price</label>
                <input
                  type="number"
                  value={svcPrice}
                  onChange={(e) => setSvcPrice(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Description</label>
                <textarea
                  rows={3}
                  value={svcDesc}
                  onChange={(e) => setSvcDesc(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                ></textarea>
              </div>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Service Image Path (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. images/wedding/img1.jpeg"
                  value={svcImageUrl}
                  onChange={(e) => setSvcImageUrl(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
                <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '5px' }}>
                  Optional. Must be a relative path located in the <strong>images/</strong> folder.
                </p>
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }}>
                Save Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Gallery Modal */}
      {galleryModalOpen && (
        <div
          id="gallery-modal"
          className="modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGalleryModalOpen(false);
          }}
          style={{
            display: 'block',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.5)',
            zIndex: 2000,
          }}
        >
          <div
            className="modal-content"
            style={{
              background: '#fff',
              margin: '5% auto',
              padding: '30px',
              width: '90%',
              maxWidth: '400px',
              borderRadius: '8px',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <span
              className="close"
              onClick={() => setGalleryModalOpen(false)}
              style={{ position: 'absolute', top: '10px', right: '15px', fontSize: '24px', cursor: 'pointer' }}
            >
              &times;
            </span>
            <h2>{galId ? 'Edit Image' : 'Add Image'}</h2>
            <form id="gallery-form" onSubmit={handleGallerySubmit}>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Title (Optional)</label>
                <input
                  type="text"
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Image File</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryFileChange}
                  style={{ width: '100%', padding: '8px' }}
                />
                {galPreview && (
                  <div style={{ marginTop: '10px', textAlign: 'center' }}>
                    <img
                      src={galPreview}
                      alt="Preview"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '150px',
                        borderRadius: '4px',
                        border: '1px solid #ddd',
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Or Image Path</label>
                <input
                  type="text"
                  placeholder="e.g. images/wedding/img1.jpeg"
                  value={galImageUrl}
                  onChange={(e) => setGalImageUrl(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
                <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '5px' }}>
                  Must be a relative path located in the <strong>images/</strong> folder.
                </p>
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }} disabled={galSaving}>
                {galSaving ? 'Saving...' : 'Save Image'}
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
