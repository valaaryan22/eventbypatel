import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Review } from '@/lib/models';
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
      return NextResponse.json({ detail: 'Review not found' }, { status: 404 });
    }
    await connectDB();
    const deleted = await Review.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ detail: 'Review not found' }, { status: 404 });
    }
    revalidateTag('reviews');
    revalidatePath('/');
    revalidatePath('/reviews');
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error('Delete review error:', err);
    return NextResponse.json({ detail: 'Failed to delete review' }, { status: 500 });
  }
}
