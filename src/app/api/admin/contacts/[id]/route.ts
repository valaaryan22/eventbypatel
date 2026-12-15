import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { ContactMessage } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';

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
      return NextResponse.json({ detail: 'Contact inquiry not found' }, { status: 404 });
    }

    await connectDB();
    const deleted = await ContactMessage.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ detail: 'Contact inquiry not found' }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error('Delete contact error:', err);
    return NextResponse.json({ detail: 'Failed to delete contact message' }, { status: 500 });
  }
}
