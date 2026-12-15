import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { Booking, Service } from '@/lib/models';
import { getCurrentActiveUser, getCurrentUser } from '@/lib/auth';
import { serializeBooking } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const skip = Number(req.nextUrl.searchParams.get('skip') || 0);
    const limit = Number(req.nextUrl.searchParams.get('limit') || 100);
    const idsParam = req.nextUrl.searchParams.get('ids') || '';
    const validObjectIds = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter((s) => mongoose.Types.ObjectId.isValid(s))
      .map((s) => new mongoose.Types.ObjectId(s));

    const authHeader = req.headers.get('authorization');
    if (authHeader) {
      const { user, error, status } = await getCurrentActiveUser(req);
      if (!user) {
        return NextResponse.json({ detail: error }, { status: status || 401 });
      }

      const query =
        validObjectIds.length > 0
          ? {
              $or: [
                { user_id: user._id },
                { _id: { $in: validObjectIds }, user_id: null },
              ],
            }
          : { user_id: user._id };

      const bookings = await Booking.find(query)
        .populate('service_id')
        .populate('user_id', 'username email phone_number')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit);
      return NextResponse.json(bookings.map(serializeBooking));
    }

    if (validObjectIds.length === 0) {
      return NextResponse.json([]);
    }

    const guestBookings = await Booking.find({
      _id: { $in: validObjectIds },
      user_id: null,
    })
      .populate('service_id')
      .sort({ created_at: -1 })
      .limit(limit);
    return NextResponse.json(guestBookings.map(serializeBooking));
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

    const parsedDate = new Date(body.event_date);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ detail: 'Invalid event date' }, { status: 400 });
    }

    const booking = await Booking.create({
      user_id: currentUser ? currentUser._id : null,
      service_id: serviceDoc._id,
      customer_name: body.customer_name
        ? String(body.customer_name).trim()
        : currentUser?.username ?? null,
      customer_phone: body.customer_phone
        ? String(body.customer_phone).trim()
        : currentUser?.phone_number ?? null,
      customer_email: body.customer_email
        ? String(body.customer_email).trim()
        : currentUser?.email ?? null,
      event_date: parsedDate,
      time: body.time ?? null,
      location: body.location ?? null,
      package: body.package ?? null,
      status: 'pending',
      special_requests: body.special_requests ?? null,
    });

    await booking.populate('service_id');
    return NextResponse.json(serializeBooking(booking), { status: 201 });
  } catch (err) {
    console.error('Create booking error:', err);
    return NextResponse.json({ detail: 'Failed to create booking' }, { status: 500 });
  }
}
