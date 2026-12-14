import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Booking } from '@/lib/models';
import { getCurrentActiveUser } from '@/lib/auth';
import { serializeBooking } from '@/lib/serialize';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ detail: 'Booking not found' }, { status: 404 });
    }
    await connectDB();
    const booking = await Booking.findOne({ _id: id, user_id: user._id }).populate('service_id');
    if (!booking) {
      return NextResponse.json({ detail: 'Booking not found' }, { status: 404 });
    }
    return NextResponse.json(serializeBooking(booking));
  } catch {
    return NextResponse.json({ detail: 'Failed to load booking' }, { status: 500 });
  }
}
