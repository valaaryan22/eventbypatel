import { unstable_cache } from 'next/cache';
import { connectDB } from './mongodb';
import { Review } from './models';
import { serializeReview } from './serialize';

export interface ReviewItem {
  id: string;
  user_id?: string | null;
  name: string;
  event_type: string;
  rating: number;
  comment: string;
  created_at: Date | string;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'default-1',
    name: 'Riya & Karan Shah',
    event_type: 'Wedding Decoration',
    rating: 5,
    comment:
      "Event's By Patel turned our wedding stage and floral mandap into an absolute dream. Every guest complimented the detailing and lighting!",
    created_at: '2026-10-18T10:00:00.000Z',
  },
  {
    id: 'default-2',
    name: 'Neha Desai',
    event_type: 'Baby Shower',
    rating: 5,
    comment:
      'Super responsive team and gorgeous pastel theme setup for my sister’s baby shower. Everything was ready on time without any stress.',
    created_at: '2026-11-04T10:00:00.000Z',
  },
  {
    id: 'default-3',
    name: 'Amit Mehta',
    event_type: 'Corporate Event',
    rating: 5,
    comment:
      'Clean, professional stage backdrop and seating arrangements for our annual corporate meetup in Ahmedabad. Highly recommended!',
    created_at: '2026-11-22T10:00:00.000Z',
  },
];

async function queryReviews(): Promise<ReviewItem[]> {
  await connectDB();
  let reviews = await Review.find({ is_approved: true })
    .sort({ created_at: -1 })
    .limit(50)
    .lean();

  if (reviews.length === 0) {
    const count = await Review.estimatedDocumentCount();
    if (count === 0) {
      await Review.insertMany(
        DEFAULT_REVIEWS.map((r) => ({
          name: r.name,
          event_type: r.event_type,
          rating: r.rating,
          comment: r.comment,
          is_approved: true,
        }))
      );
      reviews = await Review.find({ is_approved: true })
        .sort({ created_at: -1 })
        .limit(50)
        .lean();
    }
  }

  return reviews.length > 0 ? reviews.map((r) => serializeReview(r)) : DEFAULT_REVIEWS;
}

const getCachedReviewsInner = unstable_cache(queryReviews, ['reviews-list'], {
  tags: ['reviews'],
  revalidate: 300,
});

/**
 * Fetches approved client reviews from server cache (with default fallback).
 */
export async function getCachedReviews(): Promise<ReviewItem[]> {
  try {
    const items = await getCachedReviewsInner();
    return items.length > 0 ? items : DEFAULT_REVIEWS;
  } catch (err) {
    console.error('Failed to load cached reviews:', err);
    return DEFAULT_REVIEWS;
  }
}
