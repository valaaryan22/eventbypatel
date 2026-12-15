/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/services.html', destination: '/services', permanent: true },
      { source: '/gallery.html', destination: '/gallery', permanent: true },
      { source: '/contact.html', destination: '/contact', permanent: true },
      { source: '/login.html', destination: '/login', permanent: true },
      { source: '/register.html', destination: '/login#register', permanent: true },
      { source: '/dashboard.html', destination: '/dashboard', permanent: true },
      { source: '/admin.html', destination: '/admin', permanent: true },
      { source: '/admin/index.html', destination: '/admin', permanent: true },
      { source: '/forgot-password.html', destination: '/forgot-password', permanent: true },
      { source: '/reset-password.html', destination: '/reset-password', permanent: true },
    ];
  },
};

export default nextConfig;
