import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/services', '/gallery', '/reviews', '/contact'],
        disallow: ['/admin', '/dashboard', '/api/', '/login', '/forgot-password', '/reset-password'],
      },
    ],
    sitemap: 'https://www.eventsbypatel.com/sitemap.xml',
  };
}
