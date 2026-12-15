'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Api } from '@/lib/apiClient';
import { resolveImageUrl } from '@/lib/imageUtils';

interface UserProfile {
  id: string;
  username: string;
  email: string;
  phone_number?: string | null;
  profile_photo?: string | null;
  notification_email: boolean;
  notification_sms: boolean;
}

interface BookingItem {
  id: string;
  event_date: string;
  time?: string | null;
  location?: string | null;
  package?: string | null;
  status: string;
  special_requests?: string | null;
  created_at: string;
  service?: {
    name: string;
  } | null;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'likes' | 'settings'>('bookings');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [likes, setLikes] = useState<string[]>([]);
  const [likesLoading, setLikesLoading] = useState(true);

  // Settings form state
  const [settingUsername, setSettingUsername] = useState('');
  const [settingEmail, setSettingEmail] = useState('');
  const [settingPhone, setSettingPhone] = useState('');
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSms, setNotifSms] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdUpdating, setPwdUpdating] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    window.location.href = '/';
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      const profile = await Api.get<UserProfile>('/users/me', true);
      setUser(profile);
      setSettingUsername(profile.username || '');
      setSettingEmail(profile.email || '');
      setSettingPhone(profile.phone_number || '');
      setNotifEmail(profile.notification_email !== false);
      setNotifSms(profile.notification_sms === true);
    } catch {
      logout();
    }
  }, [logout]);

  const fetchUserBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const storedIds: string[] =
        typeof window !== 'undefined'
          ? JSON.parse(localStorage.getItem('recentBookingIds') || '[]')
          : [];
      const query = storedIds.length > 0 ? `?ids=${encodeURIComponent(storedIds.join(','))}` : '';
      const data = await Api.get<BookingItem[]>(`/bookings${query}`, true);
      setBookings(data || []);
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  const fetchUserLikes = useCallback(async () => {
    setLikesLoading(true);
    try {
      const data = await Api.get<string[]>('/likes/me', true);
      setLikes(data || []);
    } catch (err) {
      console.error('Failed to fetch likes', err);
    } finally {
      setLikesLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token) {
      window.location.href = '/';
      return;
    }
    if (role === 'admin') {
      window.location.href = '/admin';
      return;
    }

    fetchUserProfile();
    fetchUserBookings();
    fetchUserLikes();
  }, [fetchUserProfile, fetchUserBookings, fetchUserLikes]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const res = await Api.patch(`/bookings/${bookingId}/cancel`, null, true);
      if (res.ok) {
        alert('Booking has been cancelled.');
        fetchUserBookings();
      } else {
        const data = await res.json();
        alert('Failed to cancel: ' + (data.detail || 'Error'));
      }
    } catch {
      alert('Error trying to cancel booking');
    }
  };

  const handleUnlikeImage = async (url: string) => {
    if (!confirm('Are you sure you want to unlike this image?')) return;
    try {
      const res = await Api.post('/likes/toggle', { image_url: url }, true);
      if (res.ok) {
        const localLikes: string[] = JSON.parse(localStorage.getItem('liked_photos') || '[]');
        localStorage.setItem(
          'liked_photos',
          JSON.stringify(localLikes.filter((s) => s !== url))
        );
        fetchUserLikes();
      } else {
        alert('Failed to unlike image');
      }
    } catch {
      alert('An error occurred');
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await Api.put(
        '/users/me',
        {
          username: settingUsername,
          email: settingEmail,
          phone_number: settingPhone,
          notification_email: notifEmail,
          notification_sms: notifSms,
        },
        true
      );
      if (res.ok) {
        alert('Profile settings updated successfully!');
        fetchUserProfile();
      } else {
        const data = await res.json();
        alert('Failed to update profile: ' + (data.detail || 'Unknown error'));
      }
    } catch {
      alert('An error occurred while updating settings.');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdUpdating(true);
    setPwdMsg(null);
    try {
      const res = await Api.post(
        '/auth/change-password',
        {
          old_password: currentPassword,
          new_password: newPassword,
        },
        true
      );
      if (res.ok) {
        setPwdMsg({ text: 'Password changed successfully!', isError: false });
        setCurrentPassword('');
        setNewPassword('');
      } else {
        const data = await res.json();
        setPwdMsg({ text: data.detail || 'Failed to change password', isError: true });
      }
    } catch {
      setPwdMsg({ text: 'An error occurred', isError: true });
    } finally {
      setPwdUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !confirm(
        'Are you absolutely sure you want to delete your account? This action cannot be undone.'
      )
    ) {
      return;
    }
    try {
      const res = await Api.delete('/users/me', true);
      if (res.ok) {
        alert('Your account has been successfully deleted.');
        logout();
      } else {
        alert('Failed to delete account.');
      }
    } catch {
      alert('An error occurred during account deletion.');
    }
  };

  return (
    <>
      <Navbar />

      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="user-profile">
            <div className="avatar-circle">
              {user ? (user.profile_photo ? '' : user.username.charAt(0).toUpperCase()) : 'U'}
            </div>
            <h3 id="user-name-display">{user ? user.username : 'Loading...'}</h3>
            <p id="user-email-display">{user ? user.email : '...'}</p>
          </div>
          <ul className="sidebar-nav">
            <li>
              <a
                href="#"
                className={activeTab === 'bookings' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('bookings');
                }}
              >
                <i className="fas fa-calendar-check"></i> My Bookings
              </a>
            </li>
            <li>
              <a
                href="#"
                className={activeTab === 'likes' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('likes');
                }}
              >
                <i className="fas fa-heart"></i> Liked Images
              </a>
            </li>
            <li>
              <a
                href="#"
                className={activeTab === 'settings' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('settings');
                }}
              >
                <i className="fas fa-cog"></i> Settings
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  logout();
                }}
              >
                <i className="fas fa-sign-out-alt"></i> Logout
              </a>
            </li>
          </ul>
        </aside>

        <main id="main-content" className="main-content">
          {activeTab === 'bookings' && (
            <div id="tab-bookings">
              <h2>My Bookings</h2>
              <div id="bookings-list" className="bookings-grid">
                {bookingsLoading ? (
                  <p>Loading your bookings...</p>
                ) : bookings.length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#666', fontSize: '1.1em', padding: '20px' }}>
                    No bookings yet.
                  </p>
                ) : (
                  bookings.map((booking) => {
                    const eventDateStr = new Date(booking.event_date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    });
                    const isFuture = new Date(booking.event_date) > new Date();
                    const canCancel =
                      (booking.status === 'pending' || booking.status === 'confirmed') && isFuture;

                    return (
                      <div
                        key={booking.id}
                        className="booking-card"
                        style={{
                          border: '1px solid #ddd',
                          padding: '20px',
                          borderRadius: '8px',
                          marginBottom: '20px',
                          background: '#fff',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        }}
                      >
                        <div
                          className="booking-header"
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: '1px solid #eee',
                            paddingBottom: '15px',
                            marginBottom: '15px',
                          }}
                        >
                          <h4 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--primary-color)' }}>
                            Event: {booking.service?.name || 'Service'}
                          </h4>
                          <span
                            className={`status-badge status-${booking.status}`}
                            style={{
                              padding: '5px 12px',
                              borderRadius: '20px',
                              fontWeight: 'bold',
                              fontSize: '0.9em',
                              textTransform: 'capitalize',
                            }}
                          >
                            {booking.status}
                          </span>
                        </div>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '15px',
                          }}
                        >
                          <p style={{ margin: 0 }}>
                            <strong>
                              <i className="far fa-calendar-alt" style={{ color: '#666', width: '20px' }}></i> Date:
                            </strong>{' '}
                            <span style={{ color: '#333' }}>{eventDateStr}</span>
                          </p>
                          <p style={{ margin: 0 }}>
                            <strong>
                              <i className="far fa-clock" style={{ color: '#666', width: '20px' }}></i> Time:
                            </strong>{' '}
                            <span style={{ color: '#333' }}>{booking.time || 'Not specified'}</span>
                          </p>
                          <p style={{ margin: 0 }}>
                            <strong>
                              <i className="fas fa-map-marker-alt" style={{ color: '#666', width: '20px' }}></i>{' '}
                              Location:
                            </strong>{' '}
                            <span style={{ color: '#333' }}>{booking.location || 'Not specified'}</span>
                          </p>
                          <p style={{ margin: 0 }}>
                            <strong>
                              <i className="fas fa-box" style={{ color: '#666', width: '20px' }}></i> Package:
                            </strong>{' '}
                            <span style={{ color: '#333' }}>{booking.package || 'Not specified'}</span>
                          </p>
                        </div>
                        {booking.special_requests && (
                          <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px dashed #eee' }}>
                            <p style={{ margin: 0, color: '#555' }}>
                              <strong>Note:</strong> {booking.special_requests}
                            </p>
                          </div>
                        )}
                        <div
                          style={{
                            marginTop: '15px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-end',
                          }}
                        >
                          <div>
                            {canCancel && (
                              <button
                                onClick={() => handleCancelBooking(booking.id)}
                                className="btn"
                                style={{
                                  background: '#dc3545',
                                  color: '#fff',
                                  border: 'none',
                                  padding: '8px 15px',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '0.9em',
                                  marginTop: '10px',
                                }}
                              >
                                Cancel Booking
                              </button>
                            )}
                          </div>
                          <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#999' }}>
                            Booked on: {new Date(booking.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === 'likes' && (
            <div id="tab-likes">
              <h2>Liked Images</h2>
              <div
                id="likes-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '15px',
                  marginTop: '20px',
                }}
              >
                {likesLoading ? (
                  <p>Loading your liked images...</p>
                ) : likes.length === 0 ? (
                  <p>You have not liked any images yet.</p>
                ) : (
                  likes.map((url) => (
                    <div
                      key={url}
                      style={{
                        position: 'relative',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        height: '180px',
                      }}
                    >
                      <img
                        src={resolveImageUrl(url)}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        alt="Liked Image"
                      />
                      <button
                        onClick={() => handleUnlikeImage(url)}
                        style={{
                          position: 'absolute',
                          top: '10px',
                          right: '10px',
                          background: 'rgba(255,255,255,0.9)',
                          border: 'none',
                          borderRadius: '50%',
                          width: '35px',
                          height: '35px',
                          cursor: 'pointer',
                          color: '#e74c3c',
                          fontSize: '1.2rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                        }}
                        title="Unlike Image"
                      >
                        <i className="fas fa-heart"></i>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div id="tab-settings">
              <h2>Account Settings</h2>
              <div
                style={{
                  background: '#fff',
                  padding: '25px',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                  maxWidth: '600px',
                  marginTop: '20px',
                }}
              >
                <form id="settings-form" onSubmit={handleSettingsSubmit}>
                  <h3 style={{ marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                    Edit Profile
                  </h3>
                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                      Full Name / Username
                    </label>
                    <input
                      type="text"
                      id="setting-username"
                      placeholder="Username"
                      value={settingUsername}
                      onChange={(e) => setSettingUsername(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="setting-email"
                      placeholder="email"
                      value={settingEmail}
                      onChange={(e) => setSettingEmail(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                      Phone Number
                    </label>
                    <input
                      type="text"
                      id="setting-phone"
                      placeholder="e.g. +91"
                      value={settingPhone}
                      onChange={(e) => setSettingPhone(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                  </div>

                  <h3
                    style={{
                      marginTop: '30px',
                      marginBottom: '15px',
                      borderBottom: '1px solid #eee',
                      paddingBottom: '10px',
                    }}
                  >
                    Notification &amp; Booking Preferences
                  </h3>
                  <div className="form-group" style={{ marginBottom: '10px', display: 'flex', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      id="setting-notif-email"
                      checked={notifEmail}
                      onChange={(e) => setNotifEmail(e.target.checked)}
                      style={{ marginRight: '10px', transform: 'scale(1.2)', width: 'auto' }}
                    />
                    <label htmlFor="setting-notif-email" style={{ cursor: 'pointer', marginBottom: 0 }}>
                      Receive Booking Updates via Email
                    </label>
                  </div>
                  <div className="form-group" style={{ marginBottom: '25px', display: 'flex', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      id="setting-notif-sms"
                      checked={notifSms}
                      onChange={(e) => setNotifSms(e.target.checked)}
                      style={{ marginRight: '10px', transform: 'scale(1.2)', width: 'auto' }}
                    />
                    <label htmlFor="setting-notif-sms" style={{ cursor: 'pointer', marginBottom: 0 }}>
                      Receive SMS Alerts
                    </label>
                  </div>
                  <button type="submit" className="btn" style={{ width: '100%', padding: '12px', fontSize: '1.1em' }}>
                    Save Profile Settings
                  </button>
                </form>

                <form
                  id="password-form"
                  onSubmit={handlePasswordSubmit}
                  style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eee' }}
                >
                  <h3 style={{ marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                    Change Password
                  </h3>
                  {pwdMsg && (
                    <div
                      id="pwd-status-msg"
                      style={{
                        padding: '10px',
                        marginBottom: '10px',
                        borderRadius: '4px',
                        backgroundColor: pwdMsg.isError ? '#f8d7da' : '#d4edda',
                        color: pwdMsg.isError ? '#721c24' : '#155724',
                      }}
                    >
                      {pwdMsg.text}
                    </div>
                  )}
                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                      Current Password
                    </label>
                    <input
                      type="password"
                      id="current-password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                      New Password
                    </label>
                    <input
                      type="password"
                      id="new-password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn"
                    style={{ width: '100%', padding: '12px', fontSize: '1.1em' }}
                    disabled={pwdUpdating}
                  >
                    {pwdUpdating ? 'Updating...' : 'Change Password'}
                  </button>
                </form>

                <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #ffcccc' }}>
                  <h3 style={{ color: '#dc3545', marginBottom: '10px' }}>Danger Zone</h3>
                  <p style={{ color: '#666', fontSize: '0.9em', marginBottom: '15px' }}>
                    Once you delete your account, there is no going back. Please be certain.
                  </p>
                  <button
                    onClick={handleDeleteAccount}
                    style={{
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <Footer showCreatorCredit />
    </>
  );
}
