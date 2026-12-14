import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { Booking, Service } from '@/lib/models';
import { getCurrentActiveUser, getCurrentUser } from '@/lib/auth';
import { serializeBooking } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }

  try {
    await connectDB();
    const skip = Number(req.nextUrl.searchParams.get('skip') || 0);
    const limit = Number(req.nextUrl.searchParams.get('limit') || 100);
    const bookings = await Booking.find({ user_id: user._id })
      .populate('service_id')
      .skip(skip)
      .limit(limit);
    return NextResponse.json(bookings.map(serializeBooking));
  } catch (err) {
    console.error('Get bookings error:', err);
    return NextResponse.json({ detail: 'Failed to load bookings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded();

    const body = await req.json();
    const currentUser = await getCurrentUser(req);

    let serviceDoc = null;
    const rawServiceId = String(body.service_id || '');
    if (mongoose.Types.ObjectId.isValid(rawServiceId)) {
      serviceDoc = await Service.findById(rawServiceId);
    } else if (/^\d+$/.test(rawServiceId)) {
      const idx = Math.max(0, parseInt(rawServiceId, 10) - 1);
      const services = await Service.find().limit(idx + 1);
      serviceDoc = services[idx] || null;
    }

    if (!serviceDoc) {
      return NextResponse.json({ detail: 'Service not found' }, { status: 404 });
    }

    const booking = await Booking.create({
      user_id: currentUser ? currentUser._id : null,
      service_id: serviceDoc._id,
      event_date: new Date(body.event_date),
      time: body.time ?? null,
      location: body.location ?? null,
      package: body.package ?? null,
      status: 'pending',
      special_requests: body.special_requests ?? null,
    });

    await booking.populate('service_id');
    return NextResponse.json(serializeBooking(booking));
  } catch (err) {
    console.error('Create booking error:', err);
    return NextResponse.json({ detail: 'Failed to create booking' }, { status: 500 });
  }
}
