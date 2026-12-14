export function resolveImageUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/')) {
    return url;
  }
  return `/${url}`;
}

export function getServiceImageUrl(service: {
  name?: string;
  category?: string;
  image_url?: string | null;
}): string {
  if (service.image_url) {
    return resolveImageUrl(service.image_url);
  }
  const lowerName = `${service.name || ''} ${service.category || ''}`.toLowerCase();
  if (lowerName.includes('kanku')) return '/images/kanku pagla/img06.jpeg';
  if (lowerName.includes('eng') || lowerName.includes('engagement')) return '/images/wedding/img4.jpeg';
  if (lowerName.includes('chhatthi') || lowerName.includes('chatthi')) return '/images/chhatthi pooja/img3.jpeg';
  if (lowerName.includes('wedding')) return '/images/wedding/img4.jpeg';
  if (lowerName.includes('birthday')) return '/images/birthday/img28.jpeg';
  if (lowerName.includes('corporate')) return '/images/corporate/img35.jpeg';
  if (lowerName.includes('baby')) return '/images/baby-shower/img20.jpeg';
  if (lowerName.includes('anniversary')) return '/images/anniversery/img27.jpeg';
  if (lowerName.includes('decor') || lowerName.includes('home')) return '/images/home-decor-welcome/img78.jpeg';
  return '/images/wedding/img1.jpeg';
}
