import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeUser } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { user, error, status } = await getCurrentAdminUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    await connectDB();
    const skip = Number(req.nextUrl.searchParams.get('skip') || 0);
    const limit = Number(req.nextUrl.searchParams.get('limit') || 100);
    const users = await User.find().skip(skip).limit(limit);
    return NextResponse.json(users.map(serializeUser));
  } catch (err) {
    console.error('Admin get users error:', err);
    return NextResponse.json({ detail: 'Failed to load users' }, { status: 500 });
  }
}
