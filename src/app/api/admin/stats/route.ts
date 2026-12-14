import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { User, Booking, Service, Gallery } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeGallery } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { user, error, status } = await getCurrentAdminUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    await connectDB();
    await ensureSeeded();

    const [total_users, total_bookings, total_services, total_images, recent_uploads] =
      await Promise.all([
        User.countDocuments(),
        Booking.countDocuments(),
        Service.countDocuments(),
        Gallery.countDocuments(),
        Gallery.find().sort({ _id: -1 }).limit(5),
      ]);

    return NextResponse.json({
      total_users,
      total_bookings,
      total_services,
      total_images,
      recent_uploads: recent_uploads.map(serializeGallery),
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return NextResponse.json({ detail: 'Failed to load stats' }, { status: 500 });
  }
}
