import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserLike } from '@/lib/models';
import { getCurrentActiveUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }

  try {
    await connectDB();
    const likes = await UserLike.find({ user_id: user._id }).select('image_url');
    return NextResponse.json(likes.map((l) => l.image_url));
  } catch (err) {
    console.error('Get my likes error:', err);
    return NextResponse.json({ detail: 'Failed to load likes' }, { status: 500 });
  }
}
