import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserLike } from '@/lib/models';
import { getCurrentActiveUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const imageUrl = String(body.image_url || '');
    if (!imageUrl) {
      return NextResponse.json({ detail: 'image_url is required' }, { status: 400 });
    }

    const existing = await UserLike.findOne({ user_id: user._id, image_url: imageUrl });
    if (existing) {
      await UserLike.deleteOne({ _id: existing._id });
      return NextResponse.json({ status: 'unliked', image_url: imageUrl });
    } else {
      await UserLike.create({ user_id: user._id, image_url: imageUrl });
      return NextResponse.json({ status: 'liked', image_url: imageUrl });
    }
  } catch (err) {
    console.error('Toggle like error:', err);
    return NextResponse.json({ detail: 'Failed to toggle like' }, { status: 500 });
  }
}
