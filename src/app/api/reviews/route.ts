import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { Review } from '@/lib/models';
import { getCurrentUser } from '@/lib/auth';
import { serializeReview } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const reviews = await Review.find({ is_approved: true })
      .sort({ created_at: -1 })
      .limit(100)
      .lean();
    return NextResponse.json(reviews.map((r) => serializeReview(r)));
  } catch (err) {
    console.error('Get reviews error:', err);
    return NextResponse.json({ detail: 'Failed to load reviews' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const name = String(body.name || '').trim();
    const eventType = String(body.event_type || 'Event').trim();
    const comment = String(body.comment || '').trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

    if (!name || !comment) {
      return NextResponse.json(
        { detail: 'Your name and review message are required' },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUser(req);
    const review = await Review.create({
      user_id: currentUser ? currentUser._id : null,
      name,
      event_type: eventType || 'Event',
      rating,
      comment,
      is_approved: true,
    });

    revalidateTag('reviews');
    revalidatePath('/');
    revalidatePath('/reviews');

    return NextResponse.json(serializeReview(review), { status: 201 });
  } catch (err) {
    console.error('Create review error:', err);
    return NextResponse.json({ detail: 'Failed to submit review' }, { status: 500 });
  }
}
