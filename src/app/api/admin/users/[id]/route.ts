import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { User, UserLike } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeUser } from '@/lib/serialize';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user: adminUser, error, status } = await getCurrentAdminUser(req);
  if (!adminUser) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }
    await connectDB();
    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    const body = await req.json();

    if (body.username !== undefined && body.username !== null) {
      const existing = await User.findOne({ username: body.username, _id: { $ne: targetUser._id } });
      if (existing) {
        return NextResponse.json({ detail: 'Username already registered' }, { status: 400 });
      }
      targetUser.username = body.username;
    }

    if (body.email !== undefined && body.email !== null) {
      const existing = await User.findOne({ email: body.email, _id: { $ne: targetUser._id } });
      if (existing) {
        return NextResponse.json({ detail: 'Email already registered' }, { status: 400 });
      }
      targetUser.email = String(body.email);
    }

    if (body.phone_number !== undefined) targetUser.phone_number = body.phone_number;
    if (body.is_superuser !== undefined) targetUser.is_superuser = Boolean(body.is_superuser);
    if (body.is_active !== undefined) targetUser.is_active = Boolean(body.is_active);

    await targetUser.save();
    return NextResponse.json(serializeUser(targetUser));
  } catch (err) {
    console.error('Admin update user error:', err);
    return NextResponse.json({ detail: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user: adminUser, error, status } = await getCurrentAdminUser(req);
  if (!adminUser) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }
    await connectDB();
    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    if (targetUser._id.toString() === adminUser._id.toString()) {
      return NextResponse.json(
        { detail: 'Cannot delete your own admin account' },
        { status: 400 }
      );
    }

    await UserLike.deleteMany({ user_id: targetUser._id });
    await User.deleteOne({ _id: targetUser._id });
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error('Admin delete user error:', err);
    return NextResponse.json({ detail: 'Failed to delete user' }, { status: 500 });
  }
}
