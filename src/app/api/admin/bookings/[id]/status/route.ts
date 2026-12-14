import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Booking } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeBooking } from '@/lib/serialize';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getCurrentAdminUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ detail: 'Booking not found' }, { status: 404 });
    }
    await connectDB();
    const body = await req.json();
    const booking = await Booking.findByIdAndUpdate(
      id,
      { status: body.status },
      { new: true }
    ).populate('service_id');

    if (!booking) {
      return NextResponse.json({ detail: 'Booking not found' }, { status: 404 });
    }
    return NextResponse.json(serializeBooking(booking));
  } catch (err) {
    console.error('Admin update booking status error:', err);
    return NextResponse.json({ detail: 'Failed to update booking status' }, { status: 500 });
  }
}
