'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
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
  user?: {
    id: string;
    username: string;
    email: string;
    phone_number?: string | null;
  } | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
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

interface AdminReview {
  id: string;
  name: string;
  event_type: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface AdminContact {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  status: 'pending' | 'completed';
  responded_at?: string | null;
  created_at: string;
}

interface AdminProfile {
  username: string;
  email: string;
  is_superuser: boolean;
}

type TabKey = 'dashboard' | 'services' | 'gallery' | 'bookings' | 'contacts' | 'reviews' | 'users';

const SERVICE_CATEGORIES = [
  'Wedding',
  'Corporate',
  'Birthday',
  'Baby Shower',
  'Anniversary',
  'Home Decor',
  'Welcome Home',
  'General',
];

export default function AdminPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);

  // Admin Login Form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  const [stats, setStats] = useState<StatsData | null>(null);
  const [statsError, setStatsError] = useState(false);

  const [services, setServices] = useState<AdminService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);

  const [gallery, setGallery] = useState<AdminGalleryItem[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);

  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const [contacts, setContacts] = useState<AdminContact[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactFilter, setContactFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // Service Modal
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [svcId, setSvcId] = useState('');
  const [svcName, setSvcName] = useState('');
  const [svcCategory, setSvcCategory] = useState('Wedding');
  const [svcPrice, setSvcPrice] = useState('0');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcImageUrl, setSvcImageUrl] = useState('');
  const [svcFile, setSvcFile] = useState<File | null>(null);
  const [svcPreview, setSvcPreview] = useState('');
  const [svcSaving, setSvcSaving] = useState(false);

  // Gallery Modal
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galId, setGalId] = useState('');
  const [galTitle, setGalTitle] = useState('');
  const [galImageUrl, setGalImageUrl] = useState('');
  const [galFile, setGalFile] = useState<File | null>(null);
  const [galPreview, setGalPreview] = useState('');
  const [galSaving, setGalSaving] = useState(false);

  const verifyAdminSession = useCallback(async () => {
    setAuthChecking(true);
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      setAuthenticated(false);
      setAdminProfile(null);
      setAuthChecking(false);
      return;
    }

    try {
      const profile = await Api.get<AdminProfile>('/users/me', true);
      if (profile && profile.is_superuser) {
        setAdminProfile(profile);
        setAuthenticated(true);
      } else {
        setAuthenticated(false);
        setAdminProfile(null);
      }
    } catch {
      setAuthenticated(false);
      setAdminProfile(null);
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    verifyAdminSession();
  }, [verifyAdminSession]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Invalid email or password');
      }

      if (data.role !== 'admin') {
        throw new Error('Access denied: Administrator privileges are required for this portal.');
      }

      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', 'admin');
      setLoginPassword('');
      await verifyAdminSession();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setAuthenticated(false);
    setAdminProfile(null);
  };

  const uploadFileToCloudinary = async (file: File, folder: string): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const token = localStorage.getItem('token');
    const uploadRes = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const uploadData = await uploadRes.json().catch(() => ({}));
    if (!uploadRes.ok || !uploadData.url) {
      throw new Error(uploadData.detail || 'Cloudinary image upload failed');
    }
    return String(uploadData.url);
  };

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

  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const data = await Api.get<AdminReview[]>('/reviews');
      setReviews(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  const fetchContacts = useCallback(async () => {
    setContactsLoading(true);
    try {
      const data = await Api.get<AdminContact[]>('/admin/contacts', true);
      setContacts(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setContactsLoading(false);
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
    if (!authenticated) return;
    if (activeTab === 'dashboard') fetchStats();
    if (activeTab === 'services') fetchServices();
    if (activeTab === 'gallery') fetchGallery();
    if (activeTab === 'bookings') fetchBookings();
    if (activeTab === 'contacts') fetchContacts();
    if (activeTab === 'reviews') fetchReviews();
    if (activeTab === 'users') fetchUsers();
  }, [
    authenticated,
    activeTab,
    fetchStats,
    fetchServices,
    fetchGallery,
    fetchBookings,
    fetchContacts,
    fetchReviews,
    fetchUsers,
  ]);

  const openNewServiceModal = () => {
    setSvcId('');
    setSvcName('');
    setSvcCategory('Wedding');
    setSvcPrice('0');
    setSvcDesc('');
    setSvcImageUrl('');
    setSvcFile(null);
    setSvcPreview('');
    setServiceModalOpen(true);
  };

  const openEditServiceModal = (service: AdminService) => {
    setSvcId(service.id);
    setSvcName(service.name);
    setSvcCategory(service.category || 'General');
    setSvcPrice(String(service.price ?? 0));
    setSvcDesc(service.description || '');
    setSvcImageUrl(service.image_url || '');
    setSvcFile(null);
    setSvcPreview(getServiceImageUrl(service));
    setServiceModalOpen(true);
  };

  const handleServiceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSvcFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setSvcPreview(String(ev.target?.result || ''));
      reader.readAsDataURL(file);
    }
  };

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
    setSvcSaving(true);

    try {
      let finalImageUrl = svcImageUrl.trim();
      if (svcFile) {
        finalImageUrl = await uploadFileToCloudinary(svcFile, 'eventsbypatel/services');
      }

      const payload = {
        name: svcName.trim(),
        category: svcCategory,
        price: parseFloat(svcPrice) || 0,
        description: svcDesc.trim() || null,
        image_url: finalImageUrl || null,
      };

      const res = svcId
        ? await Api.put(`/services/${svcId}`, payload, true)
        : await Api.post('/services', payload, true);

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || 'Failed to save service');
      }

      setServiceModalOpen(false);
      setSvcId('');
      setSvcName('');
      setSvcPrice('0');
      setSvcDesc('');
      setSvcImageUrl('');
      setSvcFile(null);
      setSvcPreview('');
      fetchServices();
    } catch (err) {
      alert('Error saving service: ' + (err instanceof Error ? err.message : 'Unknown'));
    } finally {
      setSvcSaving(false);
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
        finalImageUrl = await uploadFileToCloudinary(galFile, 'eventsbypatel/gallery');
      } else if (!finalImageUrl) {
        throw new Error('Please upload an image file or provide an image URL/path.');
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

  const handleDeleteReview = async (id: string) => {
    if (!confirm('Delete this client review?')) return;
    try {
      const res = await Api.delete(`/admin/reviews/${id}`, true);
      if (!res.ok) throw new Error('Delete failed');
      fetchReviews();
    } catch {
      alert('Failed to delete review');
    }
  };

  const handleContactStatusChange = async (id: string, nextStatus: 'pending' | 'completed') => {
    try {
      const res = await Api.patch(`/admin/contacts/${id}/status`, { status: nextStatus }, true);
      if (!res.ok) throw new Error('Failed to update status');
      const updated = (await res.json()) as AdminContact;
      setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch {
      alert('Failed to update response status');
      fetchContacts();
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!confirm('Delete this contact inquiry?')) return;
    try {
      const res = await Api.delete(`/admin/contacts/${id}`, true);
      if (!res.ok) throw new Error('Delete failed');
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert('Failed to delete contact inquiry');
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

  if (authChecking) {
    return (
      <main id="main-content" className="admin-login-page">
        <div className="admin-login-card" style={{ textAlign: 'center' }}>
          <i className="fas fa-spinner fa-spin" aria-hidden="true" style={{ fontSize: '2rem', color: 'var(--primary-color)' }}></i>
          <p style={{ marginTop: '14px', color: '#475569' }}>Verifying administrator session...</p>
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main id="main-content" className="admin-login-page">
        <div className="admin-login-card">
          <div style={{ textAlign: 'center', marginBottom: '26px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'var(--gradient-primary)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                marginBottom: '12px',
                boxShadow: '0 8px 20px rgba(212, 175, 55, 0.35)',
              }}
            >
              <i className="fas fa-shield-alt"></i>
            </div>
            <h1 style={{ fontSize: '1.6rem', color: '#0f172a', margin: '0 0 6px' }}>
              Admin Portal Sign In
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
              Event&apos;s By Patel Management Console
            </p>
          </div>

          {loginError && (
            <div
              style={{
                background: '#fee2e2',
                color: '#b91c1c',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '0.88rem',
                marginBottom: '16px',
              }}
            >
              <i className="fas fa-exclamation-circle" style={{ marginRight: '8px' }}></i>
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="admin-login-email">Administrator Email</label>
              <input
                id="admin-login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@eventsbypatel.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '22px' }}>
              <label htmlFor="admin-login-password">Password</label>
              <div className="password-container">
                <input
                  id="admin-login-password"
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <i
                  className={`fas ${showLoginPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                ></i>
              </div>
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }} disabled={loginLoading}>
              {loginLoading ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div
            style={{
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.88rem',
            }}
          >
            <Link href="/" style={{ color: '#64748b' }}>
              &larr; Back to Website
            </Link>
            <Link href="/forgot-password" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>
              Forgot Password?
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="user-profile">
            <div className="avatar-circle">
              {(adminProfile?.username || 'A').charAt(0).toUpperCase()}
            </div>
            <h3>{adminProfile?.username || 'Admin Panel'}</h3>
            <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)', wordBreak: 'break-all' }}>
              {adminProfile?.email}
            </p>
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
                className={activeTab === 'contacts' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('contacts');
                }}
              >
                <i className="fas fa-envelope"></i> Contacts
              </a>
            </li>
            <li>
              <a
                href="#"
                className={activeTab === 'reviews' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('reviews');
                }}
              >
                <i className="fas fa-star"></i> Reviews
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
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleAdminLogout();
                }}
              >
                <i className="fas fa-sign-out-alt"></i> Sign Out
              </a>
            </li>
          </ul>
        </aside>

        <main id="main-content" className="main-content">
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
                <button className="btn" onClick={openNewServiceModal}>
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
                      <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '4px 0 10px' }}>
                        {s.category || 'General'}
                      </p>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn"
                          style={{ padding: '5px 10px', fontSize: '0.8rem', flex: 1 }}
                          onClick={() => openEditServiceModal(s)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn"
                          style={{ padding: '5px 10px', fontSize: '0.8rem', background: '#dc3545', flex: 1 }}
                          onClick={() => handleDeleteService(s.id)}
                        >
                          Delete
                        </button>
                      </div>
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
                            style={{ padding: '5px 10px', fontSize: '0.8rem', background: '#dc3545', flex: 1 }}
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
                      <th style={{ padding: '10px' }}>Client</th>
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
                            <td style={{ padding: '10px' }}>
                              <div style={{ fontWeight: 600 }}>
                                {b.customer_name || b.user?.username || 'Guest'}
                              </div>
                              {(b.customer_phone || b.user?.phone_number) && (
                                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                                  {b.customer_phone || b.user?.phone_number}
                                </div>
                              )}
                              {(b.customer_email || b.user?.email) && (
                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                  {b.customer_email || b.user?.email}
                                </div>
                              )}
                            </td>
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

          {activeTab === 'contacts' && (
            <div id="contacts-tab" className="tab-content">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '15px',
                }}
              >
                <h2 style={{ margin: 0 }}>Contact Inquiries</h2>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {(['all', 'pending', 'completed'] as const).map((filterKey) => {
                    const count =
                      filterKey === 'all'
                        ? contacts.length
                        : contacts.filter((c) => c.status === filterKey).length;
                    const label =
                      filterKey === 'all'
                        ? `All (${count})`
                        : filterKey === 'pending'
                          ? `Pending (${count})`
                          : `Completed (${count})`;
                    return (
                      <button
                        key={filterKey}
                        type="button"
                        onClick={() => setContactFilter(filterKey)}
                        className={`btn ${contactFilter === filterKey ? '' : 'btn-secondary'}`}
                        style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
                  <thead>
                    <tr style={{ background: 'var(--secondary-color)', color: 'white' }}>
                      <th style={{ padding: '10px' }}>Name</th>
                      <th style={{ padding: '10px' }}>Contact Info</th>
                      <th style={{ padding: '10px' }}>Message</th>
                      <th style={{ padding: '10px' }}>Date</th>
                      <th style={{ padding: '10px' }}>Response Status</th>
                      <th style={{ padding: '10px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contactsLoading ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>
                          Loading inquiries...
                        </td>
                      </tr>
                    ) : contacts.filter((c) => contactFilter === 'all' || c.status === contactFilter).length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>
                          No contact inquiries found.
                        </td>
                      </tr>
                    ) : (
                      contacts
                        .filter((c) => contactFilter === 'all' || c.status === contactFilter)
                        .map((c) => (
                          <tr key={c.id} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '10px', fontWeight: 600 }}>{c.name}</td>
                            <td style={{ padding: '10px', fontSize: '0.88rem' }}>
                              <div>
                                <a href={`mailto:${c.email}`} style={{ color: '#0284c7' }}>
                                  {c.email}
                                </a>
                              </div>
                              {c.phone && (
                                <div style={{ color: '#475569', marginTop: '2px' }}>
                                  <a href={`tel:${c.phone}`}>{c.phone}</a>
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '10px', maxWidth: '340px', whiteSpace: 'pre-wrap' }}>
                              {c.message}
                            </td>
                            <td style={{ padding: '10px', fontSize: '0.88rem' }}>
                              <div>{new Date(c.created_at).toLocaleDateString()}</div>
                              {c.responded_at && (
                                <div style={{ fontSize: '0.78rem', color: '#15803d', marginTop: '2px' }}>
                                  Done: {new Date(c.responded_at).toLocaleDateString()}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '10px' }}>
                              <select
                                value={c.status}
                                onChange={(e) =>
                                  handleContactStatusChange(
                                    c.id,
                                    e.target.value === 'completed' ? 'completed' : 'pending'
                                  )
                                }
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: '6px',
                                  border: '1px solid #cbd5e1',
                                  fontWeight: 600,
                                  background: c.status === 'completed' ? '#dcfce7' : '#fef3c7',
                                  color: c.status === 'completed' ? '#166534' : '#92400e',
                                }}
                              >
                                <option value="pending">Pending</option>
                                <option value="completed">Response Completed</option>
                              </select>
                            </td>
                            <td style={{ padding: '10px' }}>
                              <button
                                onClick={() => handleDeleteContact(c.id)}
                                className="btn"
                                style={{ padding: '5px 10px', fontSize: '0.8em', background: '#dc3545' }}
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

          {activeTab === 'reviews' && (
            <div id="reviews-tab" className="tab-content">
              <h2>Client Reviews</h2>
              <div style={{ overflowX: 'auto', marginTop: '15px' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
                  <thead>
                    <tr style={{ background: 'var(--secondary-color)', color: 'white' }}>
                      <th style={{ padding: '10px' }}>Client</th>
                      <th style={{ padding: '10px' }}>Event Type</th>
                      <th style={{ padding: '10px' }}>Rating</th>
                      <th style={{ padding: '10px' }}>Comment</th>
                      <th style={{ padding: '10px' }}>Date</th>
                      <th style={{ padding: '10px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewsLoading ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>
                          Loading reviews...
                        </td>
                      </tr>
                    ) : reviews.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>
                          No reviews yet.
                        </td>
                      </tr>
                    ) : (
                      reviews.map((r) => (
                        <tr key={r.id} style={{ borderBottom: '1px solid #eee' }}>
                          <td style={{ padding: '10px', fontWeight: 600 }}>{r.name}</td>
                          <td style={{ padding: '10px' }}>{r.event_type}</td>
                          <td style={{ padding: '10px', color: 'var(--primary-color)' }}>
                            {'★'.repeat(r.rating)}
                          </td>
                          <td style={{ padding: '10px', maxWidth: '380px' }}>{r.comment}</td>
                          <td style={{ padding: '10px' }}>
                            {new Date(r.created_at).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '10px' }}>
                            <button
                              onClick={() => handleDeleteReview(r.id)}
                              className="btn"
                              style={{ padding: '5px 10px', fontSize: '0.8em', background: '#dc3545' }}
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
              margin: '4% auto',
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
            <h2>{svcId ? 'Edit Service' : 'Add Service'}</h2>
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
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Category</label>
                <select
                  value={svcCategory}
                  onChange={(e) => setSvcCategory(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px' }}
                >
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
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
                <label style={{ display: 'block', marginBottom: '5px' }}>
                  Upload Image (Cloudinary)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleServiceFileChange}
                  style={{ width: '100%', padding: '8px' }}
                />
                {svcPreview && (
                  <div style={{ marginTop: '10px', textAlign: 'center' }}>
                    <img
                      src={svcPreview}
                      alt="Service Preview"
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
                <label style={{ display: 'block', marginBottom: '5px' }}>
                  Or Image URL / Path (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://res.cloudinary.com/... or images/wedding/img1.jpeg"
                  value={svcImageUrl}
                  onChange={(e) => setSvcImageUrl(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }} disabled={svcSaving}>
                {svcSaving ? 'Uploading & Saving...' : 'Save Service'}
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
              maxWidth: '430px',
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
                <label style={{ display: 'block', marginBottom: '5px' }}>
                  Title / Category (e.g. Wedding, Birthday)
                </label>
                <input
                  type="text"
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>
                  Upload Image File (Cloudinary)
                </label>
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
                <label style={{ display: 'block', marginBottom: '5px' }}>Or Image URL / Path</label>
                <input
                  type="text"
                  placeholder="https://res.cloudinary.com/... or images/wedding/img1.jpeg"
                  value={galImageUrl}
                  onChange={(e) => setGalImageUrl(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }} disabled={galSaving}>
                {galSaving ? 'Uploading & Saving...' : 'Save Image'}
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
