import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Booking } from '@/lib/models';
import { getCurrentActiveUser } from '@/lib/auth';
import { serializeBooking } from '@/lib/serialize';

export async function PATCH(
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
    const booking = await Booking.findOne({ _id: id, user_id: user._id });
    if (!booking) {
      return NextResponse.json({ detail: 'Booking not found' }, { status: 404 });
    }

    if (new Date(booking.event_date) < new Date()) {
      return NextResponse.json({ detail: 'Cannot cancel past bookings' }, { status: 400 });
    }

    if (!['pending', 'confirmed'].includes(booking.status)) {
      return NextResponse.json(
        { detail: 'Can only cancel pending or confirmed bookings' },
        { status: 400 }
      );
    }

    booking.status = 'cancelled';
    await booking.save();
    await booking.populate('service_id');
    return NextResponse.json(serializeBooking(booking));
  } catch (err) {
    console.error('Cancel booking error:', err);
    return NextResponse.json({ detail: 'Failed to cancel booking' }, { status: 500 });
  }
}
