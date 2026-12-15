import { unstable_cache } from 'next/cache';
import { connectDB } from './mongodb';
import { ensureSeeded } from './seed';
import { Gallery } from './models';
import { serializeGallery } from './serialize';

export interface RawGalleryItem {
  id: string;
  title?: string | null;
  image_url: string;
}

async function queryGallery(): Promise<RawGalleryItem[]> {
  await connectDB();
  let items = await Gallery.find().select('title image_url created_at').lean();
  if (items.length === 0) {
    await ensureSeeded();
    items = await Gallery.find().select('title image_url created_at').lean();
  }
  return items.map((item) => serializeGallery(item));
}

const getCachedGalleryInner = unstable_cache(queryGallery, ['gallery-list'], {
  tags: ['gallery'],
  revalidate: 300,
});

/**
 * Fetches gallery items from the Next.js server cache (falling back to empty array on error).
 */
export async function getCachedGallery(): Promise<RawGalleryItem[]> {
  try {
    return await getCachedGalleryInner();
  } catch (err) {
    console.error('Failed to load cached gallery:', err);
    return [];
  }
}
