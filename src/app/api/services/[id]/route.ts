import { NextRequest, NextResponse } from 'next/server';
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
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ detail: 'Failed to delete service' }, { status: 500 });
  }
}
