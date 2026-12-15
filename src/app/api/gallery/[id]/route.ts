import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Gallery } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeGallery } from '@/lib/serialize';

export async function PUT(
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
      return NextResponse.json({ detail: 'Gallery item not found' }, { status: 404 });
    }
    await connectDB();
    const body = await req.json();
    const item = await Gallery.findByIdAndUpdate(
      id,
      { title: body.title ?? null, image_url: body.image_url },
      { new: true }
    );
    if (!item) {
      return NextResponse.json({ detail: 'Gallery item not found' }, { status: 404 });
    }
    revalidateTag('gallery');
    revalidatePath('/gallery');
    return NextResponse.json(serializeGallery(item));
  } catch {
    return NextResponse.json({ detail: 'Failed to update gallery item' }, { status: 500 });
  }
}

export async function DELETE(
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
      return NextResponse.json({ detail: 'Gallery item not found' }, { status: 404 });
    }
    await connectDB();
    const deleted = await Gallery.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ detail: 'Gallery item not found' }, { status: 404 });
    }
    revalidateTag('gallery');
    revalidatePath('/gallery');
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ detail: 'Failed to delete gallery item' }, { status: 500 });
  }
}
