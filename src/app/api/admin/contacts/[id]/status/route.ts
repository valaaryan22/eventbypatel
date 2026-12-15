import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { ContactMessage } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeContact } from '@/lib/serialize';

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
      return NextResponse.json({ detail: 'Contact inquiry not found' }, { status: 404 });
    }

    const body = await req.json();
    const nextStatus = body.status === 'completed' ? 'completed' : 'pending';

    await connectDB();
    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      {
        status: nextStatus,
        responded_at: nextStatus === 'completed' ? new Date() : null,
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ detail: 'Contact inquiry not found' }, { status: 404 });
    }

    return NextResponse.json(serializeContact(updated));
  } catch (err) {
    console.error('Admin update contact status error:', err);
    return NextResponse.json({ detail: 'Failed to update contact status' }, { status: 500 });
  }
}
