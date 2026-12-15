'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Script from 'next/script';
import { Api } from '@/lib/apiClient';

declare global {
  interface Window {
    handleGoogleLogin?: (response: { credential: string }) => void;
  }
}

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [errorMsg, setErrorMsg] = useState('');

  // Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaQuestion, setCaptchaQuestion] = useState('...');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  // Register state
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const loadCaptcha = useCallback(async () => {
    try {
      const timestamp = Date.now();
      const res = await fetch(`/api/auth/captcha?t=${timestamp}`, {
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });
      if (res.ok) {
        const data = await res.json();
        setCaptchaQuestion(data.question);
        setCaptchaToken(data.token);
        setCaptchaAnswer('');
      }
    } catch (error) {
      console.error('Failed to load CAPTCHA:', error);
    }
  }, []);

  useEffect(() => {
    loadCaptcha();

    if (typeof window !== 'undefined') {
      if (window.location.search.includes('expired=1')) {
        setErrorMsg('Your session has expired or is invalid. Please log in again.');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      if (window.location.hash === '#register') {
        setActiveTab('register');
      }

      window.handleGoogleLogin = async (response: { credential: string }) => {
        try {
          const res = await fetch('/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: response.credential }),
          });

          if (res.ok) {
            const data = await res.json();
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('role', data.role);
            window.location.href = data.role === 'admin' ? '/admin' : '/dashboard';
          } else {
            const data = await res.json();
            setErrorMsg(
              'Google Login failed: ' + (data.detail || 'Unknown error. Check backend Client ID config.')
            );
          }
        } catch {
          setErrorMsg('Server unreachable. Please try again.');
        }
      };
    }
  }, [loadCaptcha]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);
      params.append('captcha_answer', captchaAnswer);
      params.append('captcha_token', captchaToken);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('role', data.role);
        window.location.href = data.role === 'admin' ? '/admin' : '/dashboard';
      } else {
        const data = await response.json();
        let message = 'Login failed';
        if (data.detail) {
          message = Array.isArray(data.detail)
            ? data.detail.map((err: { msg: string }) => err.msg).join(', ')
            : data.detail;
        }
        setErrorMsg(message);
        loadCaptcha();
      }
    } catch (error) {
      setErrorMsg('An error occurred: ' + (error instanceof Error ? error.message : 'Unknown'));
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const response = await Api.post('/auth/register', {
        username: regUsername,
        email: regEmail,
        password: regPassword,
      });

      if (response.ok) {
        alert('Registration successful! Please login.');
        setActiveTab('login');
        setRegUsername('');
        setRegEmail('');
        setRegPassword('');
      } else {
        const data = await response.json();
        let message = 'Registration failed';
        if (data.detail) {
          message = Array.isArray(data.detail)
            ? data.detail.map((err: { msg: string }) => err.msg).join(', ')
            : data.detail;
        }
        setErrorMsg(message);
      }
    } catch (error) {
      setErrorMsg('An error occurred: ' + (error instanceof Error ? error.message : 'Unknown'));
    }
  };

  const socialMockLogin = (provider: string) => {
    alert(`Authenticating with ${provider}... Simulated Success!`);
    localStorage.setItem('token', 'simulated_oauth_token_' + provider);
    localStorage.setItem('role', 'customer');
    window.location.href = '/dashboard';
  };

  return (
    <main
      id="main-content"
      style={{
        background: "url('/images/wedding/img4.jpeg') no-repeat center center fixed",
        backgroundSize: 'cover',
        margin: 0,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />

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

      <Link
        href="/"
        style={{
          position: 'absolute',
          top: '25px',
          left: '25px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#fff',
          textDecoration: 'none',
          fontSize: '0.95rem',
          fontWeight: 500,
          padding: '8px 16px',
          background: 'rgba(255,255,255,0.15)',
          borderRadius: '20px',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease',
          border: '1px solid rgba(255,255,255,0.2)',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
          zIndex: 10,
        }}
      >
        <i className="fas fa-home"></i> Back to Home
      </Link>

      <div className="auth-wrapper" style={{ width: '100%', maxWidth: '420px', padding: '20px', position: 'relative', zIndex: 2 }}>
        <div className="auth-logo-header" style={{ textAlign: 'center', marginBottom: '12px' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <Image
              src="/images/logo.jpeg"
              alt="Event's By Patel Logo"
              width={50}
              height={50}
              priority
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                objectFit: 'cover',
                marginBottom: '6px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
              }}
            />
            <h1
              style={{
                color: '#ffffff',
                fontSize: '1.5rem',
                margin: 0,
                fontWeight: 700,
                letterSpacing: '-0.5px',
                textShadow: '0 4px 10px rgba(0,0,0,0.6)',
              }}
            >
              Event&apos;s By Patel
            </h1>
          </Link>
        </div>

        <div
          className="form-container"
          style={{
            background: 'rgba(255,255,255,0.95)',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            padding: '25px 20px',
            margin: 0,
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
          }}
        >
          <div className="auth-tabs" style={{ display: 'flex', marginBottom: '15px', borderBottom: '2px solid #e2e8f0' }}>
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setErrorMsg('');
              }}
              style={{
                flex: 1,
                padding: '10px',
                border: 'none',
                background: 'transparent',
                fontSize: '1rem',
                fontWeight: 600,
                color: activeTab === 'login' ? 'var(--primary-color)' : '#64748b',
                borderBottom: activeTab === 'login' ? '2px solid var(--primary-color)' : 'none',
                marginBottom: '-2px',
                cursor: 'pointer',
                transition: 'all 0.3s',
              }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setErrorMsg('');
              }}
              style={{
                flex: 1,
                padding: '10px',
                border: 'none',
                background: 'transparent',
                fontSize: '1rem',
                fontWeight: 600,
                color: activeTab === 'register' ? 'var(--primary-color)' : '#64748b',
                borderBottom: activeTab === 'register' ? '2px solid var(--primary-color)' : 'none',
                marginBottom: '-2px',
                cursor: 'pointer',
                transition: 'all 0.3s',
              }}
            >
              Register
            </button>
          </div>

          {errorMsg && (
            <div
              id="error-msg"
              style={{
                color: '#ef4444',
                background: '#fee2e2',
                borderRadius: '6px',
                padding: '8px',
                fontSize: '0.85rem',
                textAlign: 'center',
                marginBottom: '10px',
                border: '1px solid #fca5a5',
              }}
            >
              {errorMsg}
            </div>
          )}

          {activeTab === 'login' ? (
            <div id="login-section">
              <form id="login-form" onSubmit={handleLoginSubmit}>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label htmlFor="username" style={{ marginBottom: '4px', fontSize: '0.85rem' }}>
                    Email or Username
                  </label>
                  <input
                    type="text"
                    id="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{ padding: '8px 12px', fontSize: '0.95rem' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label htmlFor="password" style={{ marginBottom: '4px', fontSize: '0.85rem' }}>
                    Password
                  </label>
                  <div className="password-container">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ padding: '8px 12px', fontSize: '0.95rem' }}
                    />
                    <i
                      className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                      onClick={() => setShowPassword((prev) => !prev)}
                    ></i>
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: '15px' }}>
                  <label style={{ marginBottom: '4px', fontSize: '0.85rem' }}>Security Check</label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div
                      id="captcha-question"
                      style={{
                        background: '#f1f5f9',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        letterSpacing: '2px',
                        minWidth: '80px',
                        textAlign: 'center',
                        border: '1px solid #cbd5e1',
                        userSelect: 'none',
                      }}
                    >
                      {captchaQuestion}
                    </div>
                    <input
                      type="text"
                      id="captcha-answer"
                      placeholder="Answer"
                      required
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value)}
                      style={{ width: '80px', textAlign: 'center', padding: '8px 12px', fontSize: '0.95rem' }}
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      onClick={loadCaptcha}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--primary-color)',
                        fontSize: '1.2rem',
                      }}
                      title="Reload CAPTCHA"
                    >
                      <i className="fas fa-sync-alt"></i>
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn" style={{ width: '100%', marginTop: '5px', padding: '10px', fontSize: '0.95rem' }}>
                  Login
                </button>
              </form>
              <div style={{ textAlign: 'center', marginTop: '15px' }}>
                <Link
                  href="/forgot-password"
                  style={{ fontSize: '0.9rem', color: '#64748b', textDecoration: 'none', fontWeight: 500 }}
                >
                  Forgot your password?
                </Link>
              </div>
            </div>
          ) : (
            <div id="register-section">
              <form id="register-form" onSubmit={handleRegisterSubmit}>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label htmlFor="reg-username" style={{ marginBottom: '4px', fontSize: '0.85rem' }}>
                    Username
                  </label>
                  <input
                    type="text"
                    id="reg-username"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    style={{ padding: '8px 12px', fontSize: '0.95rem' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label htmlFor="reg-email" style={{ marginBottom: '4px', fontSize: '0.85rem' }}>
                    Email
                  </label>
                  <input
                    type="email"
                    id="reg-email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    style={{ padding: '8px 12px', fontSize: '0.95rem' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label htmlFor="reg-password" style={{ marginBottom: '4px', fontSize: '0.85rem' }}>
                    Password
                  </label>
                  <input
                    type="password"
                    id="reg-password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    style={{ padding: '8px 12px', fontSize: '0.95rem' }}
                  />
                </div>
                <button type="submit" className="btn" style={{ width: '100%', marginTop: '5px', padding: '10px', fontSize: '0.95rem' }}>
                  Register
                </button>
              </form>
            </div>
          )}

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="social-login" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <div
              id="g_id_onload"
              data-client_id="your-client-id-here.apps.googleusercontent.com"
              data-context="signin"
              data-ux_mode="popup"
              data-callback="handleGoogleLogin"
              data-auto_prompt="false"
            ></div>
            <div
              className="g_id_signin"
              data-type="standard"
              data-shape="rectangular"
              data-theme="outline"
              data-text="continue_with"
              data-size="large"
              data-logo_alignment="left"
              data-width="250"
            ></div>
            <button type="button" className="btn-social btn-apple" onClick={() => socialMockLogin('Apple')}>
              <i className="fab fa-apple"></i> Continue with Apple
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
