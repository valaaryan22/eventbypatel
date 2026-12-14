import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { Gallery } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeGallery } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded();

    const skip = Number(req.nextUrl.searchParams.get('skip') || 0);
    const limit = Number(req.nextUrl.searchParams.get('limit') || 1000);
    const items = await Gallery.find().skip(skip).limit(limit);
    return NextResponse.json(items.map(serializeGallery));
  } catch (err) {
    console.error('Get gallery error:', err);
    return NextResponse.json({ detail: 'Failed to load gallery' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, error, status } = await getCurrentAdminUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const item = await Gallery.create({
      title: body.title ?? null,
      image_url: body.image_url,
    });
    return NextResponse.json(serializeGallery(item));
  } catch (err) {
    console.error('Create gallery item error:', err);
    return NextResponse.json({ detail: 'Failed to add gallery item' }, { status: 500 });
  }
}
