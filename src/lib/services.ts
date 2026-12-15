import { unstable_cache } from 'next/cache';
import { connectDB } from './mongodb';
import { ensureSeeded } from './seed';
import { Service } from './models';
import { serializeService } from './serialize';

export interface ServiceItem {
  id: string | number;
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
  category?: string;
}

export const FALLBACK_SERVICES: ServiceItem[] = [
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

async function queryServices(): Promise<ServiceItem[]> {
  await connectDB();
  let services = await Service.find().lean();
  if (services.length === 0) {
    await ensureSeeded();
    services = await Service.find().lean();
  }
  if (services.length === 0) {
    return FALLBACK_SERVICES;
  }
  return services.map((service) => serializeService(service));
}

const getCachedServicesInner = unstable_cache(queryServices, ['services-list'], {
  tags: ['services'],
  revalidate: 300,
});

/**
 * Fetches services from the Next.js server cache (falling back to defaults if DB fails).
 */
export async function getCachedServices(): Promise<ServiceItem[]> {
  try {
    const services = await getCachedServicesInner();
    return services.length > 0 ? services : FALLBACK_SERVICES;
  } catch (err) {
    console.error('Failed to load cached services:', err);
    return FALLBACK_SERVICES;
  }
}
