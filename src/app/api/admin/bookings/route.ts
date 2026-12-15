import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Booking } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeBooking } from '@/lib/serialize';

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
    const bookings = await Booking.find()
      .populate('service_id')
      .populate('user_id', 'username email phone_number')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);
    return NextResponse.json(bookings.map(serializeBooking));
  } catch (err) {
    console.error('Admin get bookings error:', err);
    return NextResponse.json({ detail: 'Failed to load bookings' }, { status: 500 });
  }
}
