import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Service } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeService } from '@/lib/serialize';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ detail: 'Service not found' }, { status: 404 });
    }
    await connectDB();
    const service = await Service.findById(id);
    if (!service) {
      return NextResponse.json({ detail: 'Service not found' }, { status: 404 });
    }
    return NextResponse.json(serializeService(service));
  } catch {
    return NextResponse.json({ detail: 'Failed to fetch service' }, { status: 500 });
  }
}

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
      return NextResponse.json({ detail: 'Service not found' }, { status: 404 });
    }
    await connectDB();
    const body = await req.json();
    const updated = await Service.findByIdAndUpdate(
      id,
      {
        name: body.name,
        description: body.description ?? null,
        price: Number(body.price ?? 0),
        image_url: body.image_url ?? null,
        category: body.category || 'General',
      },
      { new: true }
    );
    if (!updated) {
      return NextResponse.json({ detail: 'Service not found' }, { status: 404 });
    }
    revalidateTag('services');
    revalidatePath('/services');
    return NextResponse.json(serializeService(updated));
  } catch {
    return NextResponse.json({ detail: 'Failed to update service' }, { status: 500 });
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
      return NextResponse.json({ detail: 'Service not found' }, { status: 404 });
    }
    await connectDB();
    const deleted = await Service.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ detail: 'Service not found' }, { status: 404 });
    }
    revalidateTag('services');
    revalidatePath('/services');
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ detail: 'Failed to delete service' }, { status: 500 });
  }
}
